import { z } from 'zod';
import { createTRPCRouter, protectedProcedure } from '@/server/api/trpc';

export const ideaSubscriptionRouter = createTRPCRouter({
  doSilence: protectedProcedure
    .input(
      z.object({
        ideaId: z.string()
      })
    )
    .mutation(({ ctx, input }) => {
      const { ideaId } = input;

      return ctx.prisma.ideaSubscription.update({
        data: {
          hard: false,
          soft: false
        },
        where: {
          userId_ideaId: { userId: ctx.session.user.id, ideaId }
        }
      });
    })
});
