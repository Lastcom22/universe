import { createTRPCRouter, protectedProcedure } from '@/server/api/trpc';
import { z } from 'zod';

export const userDetailsRouter = createTRPCRouter({
  get: protectedProcedure.input(z.object({ userId: z.string() })).query(({ ctx, input }) => {
    return ctx.prisma.userDetails.findUnique({ where: { userId: input.userId } });
  })
});
