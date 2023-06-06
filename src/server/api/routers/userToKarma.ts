
import { createTRPCRouter, protectedProcedure } from '@/server/api/trpc';

export const userToKarmaRouter = createTRPCRouter({
  
  getAll: protectedProcedure.query(({ ctx }) => {
    return ctx.prisma.userToKarma.findMany()
  })
});
