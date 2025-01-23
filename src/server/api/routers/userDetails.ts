import { env } from '@/env.mjs';
import { createTRPCRouter, protectedProcedure } from '@/server/api/trpc';
import addKarmaPoints from '@/utils/karma/karma-points';
import { z } from 'zod';

export const userDetailsRouter = createTRPCRouter({
  get: protectedProcedure.input(z.object({ userId: z.string() })).query(async ({ ctx, input }) => {
    const isUc3m = env.NEXT_PUBLIC_CONFIG_CLIENT === 'universe_uc3m';
    const result = await ctx.prisma.userDetails.findUnique({ where: { userId: input.userId } });

    if (result) {
      if (isUc3m) {
        result.firstName = null;
        result.firstLastName = null;
        result.secondLastName = null;
      }
    }

    return result;
  }),
  update: protectedProcedure
    .input(
      z.object({
        id: z.string(),
        bio: z.string().optional(),
        web: z.string().optional(),
        image: z.string().optional()
      })
    )
    .mutation(async ({ ctx, input }) => {
      if (!input.bio && !input.web && !input.image) {
        return;
      }

      if (input.id !== ctx.session.user.id && ctx.session.user.role?.name !== 'ADMIN') {
        throw new Error('Unauthorized');
      }

      const userDetails = await ctx.prisma.userDetails.findUnique({
        where: {
          userId: input.id
        },
        select: {
          image: true
        }
      });

      if (!userDetails) {
        throw new Error('User not found');
      }

      if (!userDetails.image && input.image) {
        await addKarmaPoints(ctx.prisma, input.id, 'k-add-imagen-profile');
        console.log(`Karma points added for adding profile image: ${input.id}`);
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
