import { createTRPCRouter, protectedProcedure } from '@/server/api/trpc';

export const lifeCycleGroupRouter = createTRPCRouter({
  getAll: protectedProcedure.query(({ ctx }) => {
    return ctx.prisma.lifeCycleGroup.findMany({
		include: {
			lifeCycle: true
		  }
	});
  }),
  
});
