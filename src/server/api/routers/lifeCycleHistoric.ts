import { createTRPCRouter, protectedProcedure } from '@/server/api/trpc';

export const lifeCycleHistoricRouter = createTRPCRouter({
  getAll: protectedProcedure.query(({ ctx }) => {
    return ctx.prisma.lifeCycleHistoric.findMany({
		include: {
        idea: true,
        status: true
      }});
  }),
  
});
