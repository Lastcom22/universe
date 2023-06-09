import { createTRPCRouter, protectedProcedure } from '@/server/api/trpc';

export const lifeCycleRouter = createTRPCRouter({
  getAll: protectedProcedure.query(({ ctx }) => {
    return ctx.prisma.lifeCycle.findMany({
		include: {
        ideas: {
          where: {
            active: true
          }
        },
        
      }});
  }),
  
});
