import { createTRPCRouter, protectedProcedureAdmin } from '@/server/api/trpc';

export const lifeCycleHistoricRouter = createTRPCRouter({
  getAll: protectedProcedureAdmin.query(({ ctx }) => {
    return ctx.prisma.lifeCycleHistoric.findMany({
      select: {
        idea: true,
        status: true
      }
    });
  })
});
