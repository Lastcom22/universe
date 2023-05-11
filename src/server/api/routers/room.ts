import { createTRPCRouter, protectedProcedure } from '@/server/api/trpc';
import { z } from 'zod';
import { RoomAccess } from '@prisma/client';

export const roomRouter = createTRPCRouter({
  getAll: protectedProcedure.query(({ ctx }) => {
    return ctx.prisma.room.findMany();
  }),
  create: protectedProcedure
    .input(
      z.object({
        name: z.string(),
        description: z.string(),
        publicDescription: z.string(),
        image: z.string().optional(),
        secret: z.boolean(),
        contestId: z.string().optional(),
        categories: z.array(z.string()),
        access: z.enum([RoomAccess.DIRECT, RoomAccess.PETITION, RoomAccess.INVITATION]),
      })
    )
    .mutation(({ ctx, input }) => {
      const { categories, ...data } = input;

      const room = {
        ...data,
        categories: {
          connect: categories.map((c) => ({ id: c }))
        }
      };
      return ctx.prisma.room.create({ data: room });
    })
});
