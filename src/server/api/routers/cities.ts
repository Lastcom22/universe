import { createTRPCRouter, protectedProcedure } from '@/server/api/trpc';

export const citiesRouter = createTRPCRouter({
  getAll: protectedProcedure.query(({ ctx }) => {
    return ctx.prisma.cities.findMany();
  }),
  
}); 
