import { createTRPCRouter, protectedProcedure } from '@/server/api/trpc';


export const coutriesRouter = createTRPCRouter({
  getAll: protectedProcedure.query(({ ctx }) => {
    return ctx.prisma.countries.findMany();
  })

});