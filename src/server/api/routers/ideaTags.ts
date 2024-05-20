import { createTRPCRouter, publicProcedure } from '@/server/api/trpc';

export const IdeaTagRouter = createTRPCRouter({
  getAll: publicProcedure.query(({ ctx }) => {
    return ctx.prisma.ideaTag.findMany({
      where: {
        ideas: {
          some: {
            active: true
          }
        },
      }
    });
  }),
});