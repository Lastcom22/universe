import { createTRPCRouter, protectedProcedure } from '@/server/api/trpc';

export const languageRouter = createTRPCRouter({
  getAll: protectedProcedure.query(({ ctx }) => {
    return ctx.prisma.language.findMany();
  }),
  
}); 
