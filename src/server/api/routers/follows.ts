import { createTRPCRouter, protectedProcedure } from '@/server/api/trpc';
import { z } from 'zod';


export const followsRouter = createTRPCRouter({

    create: protectedProcedure.input(z.object({
        followingId: z.string(),
      })).mutation(({ctx, input}) => {
        // eslint-disable-next-line @typescript-eslint/no-unsafe-return
        return ctx.prisma.follows.create({
          data: {
            followerId: ctx.session.user.id,
            followingId: input.followingId,
          }
        })
      }),
      delete: protectedProcedure.input(z.object({
        followingId: z.string(),
      })).mutation(({ ctx, input }) => {
        const { followingId } = input;
    
        return ctx.prisma.follows.deleteMany({
          where: {
            followerId: ctx.session.user.id,
            followingId: followingId,
          },
        });
      })
});