/* eslint-disable @typescript-eslint/no-unsafe-assignment */
import { z } from 'zod';
import addKarmaPoints from '@/utils/karma/karma-points';
import { createTRPCRouter, protectedProcedure } from '@/server/api/trpc';
import createNotification from '@/utils/notifications/createNotifications';
import { env } from '@/env.mjs';
import AuthorizedToVote from '@/utils/IdeasActions/AuthorizedToVote';
import { get } from '@vercel/edge-config';
import { type EdgeConfig } from '@/types/edge_config';
import { nullifyPassword } from '@/utils/excludePassword';

export const ideaToUserRouter = createTRPCRouter({
  get: protectedProcedure.input(z.object({ userId: z.string(), ideaId: z.string() })).query(async ({ ctx, input }) => {
    const isUc3m = env.NEXT_PUBLIC_CONFIG_CLIENT === 'universe_uc3m';
    if (input.userId !== ctx.session.user.id) return;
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

    if (result) {
      result.user = nullifyPassword(result?.user);
    }

    return result;
  }),
  addVote: protectedProcedure
    .input(
      z.object({
        id: z.string()
      })
    )
    .mutation(({ ctx, input }) => {
      const { id } = input;

      return ctx.prisma.$transaction(async (tx) => {
        const idea = await tx.idea.findUniqueOrThrow({
          where: {
            id
          },
          include: {
            authors: true,
            status: true,
            bag: true
          }
        });

        const settings = (await get(env.NEXT_PUBLIC_CONFIG_CLIENT)) as EdgeConfig;

        const ALLOW_AUTOVOTES = settings.votes.allow_autovotes === 'true';

        const ideaCreatedByCurrentUser = idea.createdById === ctx.session.user.id;

        const voteAllow = ideaCreatedByCurrentUser ? ALLOW_AUTOVOTES : true;

        const AuthorizedvoteIdea = AuthorizedToVote({
          idea: idea,
          user: { id: ctx.session.user.id },
          hasVoted: false,
          AUTOVOTES: voteAllow
        });

        if (!AuthorizedvoteIdea.Authorized) throw new Error('Error');

        const existingVotes = await tx.historicVoted.count({
          where: {
            ideaId: id,
            userId: ctx.session.user.id
          }
        });

        if (existingVotes >= 1) {
          throw new Error('User has already voted twice for this idea.');
        }

        await tx.ideaToUser.upsert({
          create: {
            userId: ctx.session.user.id,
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
            userId_ideaId: { userId: ctx.session.user.id, ideaId: id }
          }
        });

        await tx.historicVoted.createMany({
          data: {
            ideaId: id,
            userId: ctx.session.user.id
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
            ofUsers: ctx.session.user.id,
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
        likeActivated: z.boolean()
      })
    )
    .mutation(({ ctx, input }) => {
      const { id, likeActivated } = input;
      return ctx.prisma.$transaction(async (tx) => {
        const idea = await tx.idea.findUniqueOrThrow({
          where: {
            id
          }
        });

        await tx.ideaToUser.upsert({
          create: {
            userId: ctx.session.user.id,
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
            userId_ideaId: { userId: ctx.session.user.id, ideaId: id }
          }
        });

        await tx.ideaSubscription.upsert({
          create: {
            userId: ctx.session.user.id,
            ideaId: id,
            hard: true
          },
          update: {
            hard: !likeActivated
          },
          where: {
            userId_ideaId: { userId: ctx.session.user.id, ideaId: id }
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
