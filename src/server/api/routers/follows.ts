import { createTRPCRouter, protectedProcedure } from '@/server/api/trpc';
import { z } from 'zod';


export const followsRouter = createTRPCRouter({

    create: protectedProcedure.input(z.object({
        followerId: z.string(),
        followingId: z.string(),
      })).mutation(({ctx, input}) => {
        // eslint-disable-next-line @typescript-eslint/no-unsafe-return
        return ctx.prisma.follows.create({
          data: {
            followerId: input.followerId,
            followingId: input.followingId,
          }
        })
      }),
      delete: protectedProcedure.input(z.object({
        followerId: z.string(),
        followingId: z.string(),
      })).mutation(({ ctx, input }) => {
        const { followerId, followingId } = input;
    
        return ctx.prisma.follows.deleteMany({
          where: {
            followerId: followerId,
            followingId: followingId,
          },
        });
      })
});