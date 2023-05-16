import { z } from 'zod';
import { createTRPCRouter, protectedProcedure } from '@/server/api/trpc';

export const ideaSubscriptionRouter = createTRPCRouter({
  getAll: protectedProcedure.query(({ ctx }) => {
    return ctx.prisma.ideaSubscription.findMany({
      include: {
        idea: true,
        user: true
      }
    });
  }),
  getSubscriptionsIdea: protectedProcedure.input(z.object({ ideaId: z.string() })).query(({ ctx, input }) => {
    return ctx.prisma.ideaSubscription.findMany({
      where: {
        ideaId: input.ideaId
      },
      include: {
        idea: true
      }
    });
  }),
  getSubscriptionsUser: protectedProcedure.input(z.object({ userId: z.string() })).query(({ ctx, input }) => {
    return ctx.prisma.ideaSubscription.findMany({
      where: {
        userId: input.userId
      },
      include: {
        user: true
      }
    });
  }),
  getSubscriptionsIdeaUser: protectedProcedure.input(z.object({ userId: z.string(), ideaId: z.string() })).query(({ ctx, input }) => {
    return ctx.prisma.ideaSubscription.findFirst({
      where: {
        ideaId: input.ideaId,
        userId: input.userId
      },
      include: {
        idea: true,
        user: true
      }
    });
  }),
  doSilence: protectedProcedure
    .input(
      z.object({
        ideaId: z.string(),
        userId: z.string(),
      })
    )
    .mutation(({ ctx, input }) => {
      const { ideaId, userId } = input

      return ctx.prisma.ideaSubscription.update({
        data: {
          hard: false,
          soft: false
        },
        where: {
          userId_ideaId: {userId, ideaId}
        }
      });
    })
});
