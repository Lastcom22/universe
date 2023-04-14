import { z } from 'zod';
import { createTRPCRouter, protectedProcedure } from '@/server/api/trpc';

export const ideaSubscriptionRouter = createTRPCRouter({
      getAll: protectedProcedure.query(({ ctx }) => {
        return ctx.prisma.ideaSubscription.findMany({
          include: {
            idea: true,
            user: true,
          }
        });
      }),
      getSubscriptionsIdea: protectedProcedure.input(z.object({ideaId: z.string()})).query(({ ctx, input }) => {
        return ctx.prisma.ideaSubscription.findMany({
          where: {
            ideaId: input.ideaId,
          },
          include: {
            idea: true
          }
        });
      }),
      getSubscriptionsUser: protectedProcedure.input(z.object({userId: z.string()})).query(({ ctx, input }) => {
        return ctx.prisma.ideaSubscription.findMany({
          where: {
            userId: input.userId,
          },
          include: {
            user: true
          }
        });
      }),
      getSubscriptionsIdeaUser: protectedProcedure.input(z.object({userId: z.string(), ideaId: z.string(), })).query(({ ctx, input }) => {
        return ctx.prisma.ideaSubscription.findFirst({
          where: {
            ideaId: input.ideaId,
            userId: input.userId
          },
          include: {
            idea: true,
            user: true
          }
        })
      }),
      doSubscribe: protectedProcedure
        .input(
          z.object({
            ideaId: z.string(),
            userId: z.string()
          })
        )
        .mutation(({ ctx, input }) => {
          const { ideaId, userId, ...data } = input;
          
          return ctx.prisma.$transaction(async (tx) => {
            await tx.ideaSubscription.create({
              data: {
                ...data,
                ideaId: ideaId,
                userId: userId,
                },
            })
          });
        }),
      doUnSubscribe: protectedProcedure
        .input(
          z.object({
            id: z.string(),
          })
        )
        .mutation(({ ctx, input }) => {
          const { id } = input;
          
          return ctx.prisma.$transaction(async (tx) => {
            await tx.ideaSubscription.delete({
              where: {
                id: id
              }
            })
          });
        }),

            


});