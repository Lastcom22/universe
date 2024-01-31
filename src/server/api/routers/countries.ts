import { createTRPCRouter, protectedProcedure, publicProcedure } from '@/server/api/trpc';


export const coutriesRouter = createTRPCRouter({
  getAll: protectedProcedure.query(({ ctx }) => {
    return ctx.prisma.countries.findMany();
  }),

  getAllPublic: publicProcedure.query(({ ctx }) => {
    return ctx.prisma.countries.findMany();
  })

});