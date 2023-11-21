import { createTRPCRouter, protectedProcedure } from '@/server/api/trpc';

export const tagToIdeaRouter = createTRPCRouter({
  getAll: protectedProcedure.query(({ ctx }) => {
    return ctx.prisma.ideaTag.findMany();
  }),
});
  