
import { createTRPCRouter, protectedProcedureAdmin } from '@/server/api/trpc';

export const userToKarmaRouter = createTRPCRouter({
  
  getAll: protectedProcedureAdmin.query(({ ctx }) => {
    return ctx.prisma.userToKarma.findMany()
  })
});
