import { createTRPCRouter, protectedProcedure } from '@/server/api/trpc';
import { z } from 'zod';

export const userDetailsRouter = createTRPCRouter({
  get: protectedProcedure.input(z.object({ userId: z.string() })).query(({ ctx, input }) => {
    return ctx.prisma.userDetails.findUnique({ where: { userId: input.userId } });
  }),
  update: protectedProcedure
    .input(
      z.object({
        id: z.string(),
        bio: z.string().optional(),
        web: z.string().optional(),
        image: z.string().optional(),
      })
    )
    .mutation(({ ctx, input }) => {
      if (!input.bio && !input.web && !input.image) {
        return
      }
      return ctx.prisma.userDetails.update({
        data: {
          ...(input.bio ? { bio: input.bio } : {}),
          ...(input.web ? { web: input.web } : {}),
          ...(input.image ? { image: input.image } : {})
        },
        where: {
          userId: input.id
        }
      });
    })
});
