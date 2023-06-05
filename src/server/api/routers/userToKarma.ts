
import { createTRPCRouter, protectedProcedure } from '@/server/api/trpc';
import { z } from 'zod';

export const userToKarmaRouter = createTRPCRouter({
  
  getAll: protectedProcedure.query(({ ctx }) => {
    return ctx.prisma.userToKarma.findMany()
  }),
  create: protectedProcedure
    .input(
      z.object({
        userId: z.string(),
        karmaCode: z.string(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const { userId, karmaCode } = input;
      return ctx.prisma.$transaction(async (tx) => {

        const karma = await tx.karma.findFirst({
          where: {
            code: karmaCode
          }
        });

        const user = await tx.user.findUniqueOrThrow({
          where: {
            id: userId
          }
        });

        await tx.userToKarma.create({
          data: {
            userId: user.id,
            karmaId: karma!.id,
          },
        });

        return tx.user.update({
          data: {
            totalKarma: user.totalKarma ?? 0  + karma!.value
          },
          where: {
            id: userId
          }
        });
      });
    })
});
