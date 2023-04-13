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

      
})