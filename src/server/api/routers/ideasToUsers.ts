/* eslint-disable @typescript-eslint/no-unsafe-assignment */
import { z } from 'zod';
import addKarmaPoints from '@/utils/karma/karma-points';
import { createTRPCRouter, protectedProcedure } from '@/server/api/trpc';
import createNotification from '@/utils/notifications/createNotifications';
import { env } from '@/env.mjs';

export const ideaToUserRouter = createTRPCRouter({
  getAll: protectedProcedure.query(({ ctx }) => {
    return ctx.prisma.ideaToUser.findMany({
      include: {
        idea: true,
        user: true
      }
    });
  }),
  get: protectedProcedure.input(z.object({ userId: z.string(), ideaId: z.string() })).query(async ({ ctx, input }) => {
    const isUc3m = env.NEXT_PUBLIC_CONFIG_CLIENT === 'universe_uc3m';
    const result = await ctx.prisma.ideaToUser.findUnique({
      where: {
        userId_ideaId: {
          ideaId: input.ideaId,
          userId: input.userId
        }
      },
      include: {
        idea: true,
        user: true
      }
    });

    if (isUc3m && result) {
      result.user.name = null;
      result.user.email = null;
    }

    return result;
  }),
  addVote: protectedProcedure
    .input(
      z.object({
        id: z.string(),
        userId: z.string()
      })
    )
    .mutation(({ ctx, input }) => {
      const { id, userId } = input;

      return ctx.prisma.$transaction(async (tx) => {
        const idea = await tx.idea.findUniqueOrThrow({
          where: {
            id
          },
          include: {
            authors: true,
            status: {
              select: {
                vote: true
              }
            },
            bag: {
              select: {
                blockVotes: true
              }
            }
          }
        });
        if (!idea.status.vote || idea.bag?.blockVotes) return;
        await tx.ideaToUser.upsert({
          create: {
            userId: userId,
            ideaId: id,
            hasView: true,
            hasLiked: false,
            comment: false,
            hasVoted: true
          },
          update: {
            hasVoted: true
          },
          where: {
            userId_ideaId: { userId, ideaId: id }
          }
        });

        await tx.historicVoted.createMany({
          data: {
            ideaId: id,
            userId: userId
          }
        });

        await tx.ideaSubscription.upsert({
          create: {
            userId: userId,
            ideaId: id,
            soft: true
          },
          update: {
            soft: true
          },
          where: {
            userId_ideaId: { userId, ideaId: id }
          }
        });

        const authorPromises = idea.authors.map((author) => addKarmaPoints(tx, author.id, 'k-receive-upvote'));

        await Promise.all(authorPromises);

        await addKarmaPoints(tx, ctx.session.user.id, 'k-vote-idea', id);

        if (idea.updatedById !== ctx.session.user.id) {
          await createNotification({
            tx: tx,
            notificationCodes: ['ReceiveVoteOnIdea'],
            objectId: input.id,
            usersID: [idea.updatedById],
            ofUsers: userId,
            objectType: 'idea'
          });
        }

        return tx.idea.update({
          data: {
            totalVotes: idea.totalVotes + 1
          },
          where: {
            id
          }
        });
      });
    }),
  addLike: protectedProcedure
    .input(
      z.object({
        id: z.string(),
        userId: z.string(),
        likeActivated: z.boolean()
      })
    )
    .mutation(({ ctx, input }) => {
      const { id, userId, likeActivated } = input;
      return ctx.prisma.$transaction(async (tx) => {
        const idea = await tx.idea.findUniqueOrThrow({
          where: {
            id
          }
        });

        await tx.ideaToUser.upsert({
          create: {
            userId: userId,
            ideaId: id,
            hasView: true,
            comment: false,
            hasLiked: true,
            hasVoted: false
          },
          update: {
            hasLiked: !likeActivated
          },
          where: {
            userId_ideaId: { userId, ideaId: id }
          }
        });

        await tx.ideaSubscription.upsert({
          create: {
            userId: userId,
            ideaId: id,
            hard: true
          },
          update: {
            hard: !likeActivated
          },
          where: {
            userId_ideaId: { userId, ideaId: id }
          }
        });

        return tx.idea.update({
          data: {
            totalLikes: likeActivated ? idea.totalLikes - 1 : idea.totalLikes + 1
          },
          where: {
            id
          }
        });
      });
    })
});
