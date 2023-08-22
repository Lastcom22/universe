/* eslint-disable @typescript-eslint/no-unsafe-assignment */
import {  z } from 'zod';
import addKarmaPoints from '@/utils/karma/karma-points';
import { createTRPCRouter, protectedProcedure } from '@/server/api/trpc';
import createNotification from '@/utils/notifications/createNotifications'
import { NotificationCode } from '@prisma/client';

export const ideaToUserRouter = createTRPCRouter({
  getAll: protectedProcedure.query(({ ctx }) => {
    return ctx.prisma.ideaToUser.findMany({
      include: {
        idea: true,
        user: true,        
      }
    });
  }),
  get: protectedProcedure.input(z.object({userId: z.string(), ideaId: z.string(), })).query(({ ctx, input }) => {
    return ctx.prisma.ideaToUser.findUnique({
      where: {
        userId_ideaId: {
          ideaId: input.ideaId,
          userId: input.userId
        }
        },
      include: {
        idea: true,
        user: true,
      }
    });
  }),
  addVote: protectedProcedure
    .input(
      z.object({
        id: z.string(),
        userId: z.string(),
        voteActivated: z.boolean()
        
      })
    )
    .mutation(({ ctx, input }) => {
      const { id, userId, voteActivated } = input;
      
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
            hasLiked: false, 
            hasVoted: true,
          },
          update: {
            hasVoted: !voteActivated
          },
          where: {
            userId_ideaId: {userId, ideaId: id}
          }
        })

        await tx.ideaSubscription.upsert({
          create: {
            userId: userId,
            ideaId: id,
            soft: true
          },
          update: {
            soft: !voteActivated
          },
          where: {
            userId_ideaId: {userId, ideaId: id}
          }
        })

        await addKarmaPoints(tx, idea.createdById, 'k-receive-upvote')
        await addKarmaPoints(tx, ctx.session.user.id, 'k-vote-idea')

        await createNotification({
          tx: tx,
          notificationCodes: [NotificationCode.ReceiveVoteOnIdea],
          objectId: input.id,
          objectType: "idea"
        })

        return tx.idea.update({
          data: {            
            totalVotes: voteActivated ? idea.totalVotes - 1 : idea.totalVotes + 1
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
            hasLiked: true, 
            hasVoted: false,
          },
          update: {
            hasLiked: !likeActivated
          },
          where: {
            userId_ideaId: {userId, ideaId: id}
          }
        })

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
            userId_ideaId: {userId, ideaId: id}
          }
        })

        return tx.idea.update({
          data: {
            totalLikes: likeActivated ? idea.totalLikes - 1 : idea.totalLikes + 1
          },
          where: {
            id
          }
        });

      });
    }),
});
