import { createTRPCRouter, protectedProcedure } from '@/server/api/trpc';
import { z } from 'zod';

export const ideaLogRouter = createTRPCRouter({
  
  create: protectedProcedure
    .input(
      z.object({
        ideaId: z.string(),
        oldFields: z.string(),
        newFields: z.string(),
      })
    )
    .mutation(({ ctx, input }) => {
      const {oldFields, newFields, ...data} = input
      return ctx.prisma.ideaLog.create({
      data: {
          oldFields: JSON.parse(oldFields),
          newFields: JSON.parse(newFields),
          userId: ctx.session.user.id,
          ...data
        }
      });
    }),
});