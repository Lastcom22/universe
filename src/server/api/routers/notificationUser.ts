import { createTRPCRouter, protectedProcedure, protectedProcedureAdmin } from '@/server/api/trpc';
import { z } from 'zod';

export const notificationUserRouter = createTRPCRouter({
  getByUser: protectedProcedure
    .input(
      z.object({
        userId: z.string().optional()
      })
    )
    .query(({ ctx, input }) => {
      if (!input.userId) return;
      if (input.userId !== ctx.session.user.id) return;

      const where = { AND: [{ userId: input.userId }, { seen: false }, { sent: true }] };
      return ctx.prisma.$transaction([
        ctx.prisma.notificationUser.findMany({ where, orderBy: { createdAt: 'desc' } }),
        ctx.prisma.notificationUser.count({ where })
      ]);
    }),

  getByUserAll: protectedProcedure
    .input(
      z.object({
        take: z.number().optional(),
        skip: z.number().optional(),
        userId: z.string().optional()
      })
    )
    .query(({ ctx, input }) => {
      if (!input.userId) return;
      if (input.userId !== ctx.session.user.id) return;

      const where = { AND: [{ userId: input.userId }, { sent: true }] };
      return ctx.prisma.$transaction([
        ctx.prisma.notificationUser.findMany({
          take: input?.take ?? 100,
          skip: input?.skip ?? 0,
          where,
          orderBy: { createdAt: 'desc' }
        }),
        ctx.prisma.notificationUser.count({ where })
      ]);
    }),
  createMany: protectedProcedureAdmin
    .input(
      z.object({
        users: z.array(z.string()).optional(),
        link: z.string(),
        text: z.string(),
        notificationId: z.string(),
        sendingDate: z.date().optional(),
        sent: z.boolean(),
        sentAt: z.date().optional(),
        emailSubject: z.string(),
        emailText: z.string()
      })
    )
    .mutation(({ ctx, input }) => {
      const { users, ...data } = input;
      if (!users || users.length === 0) return;

      return ctx.prisma.notificationUser.createMany({
        data: [
          ...users.map((u) => ({
            ...data,
            userId: u
          }))
        ]
      });
    }),
  markAsSeen: protectedProcedure
    .input(
      z.object({
        id: z.string()
      })
    )
    .mutation(({ ctx, input }) => {
      const date = new Date();
      return ctx.prisma.notificationUser.update({
        data: {
          seen: true,
          seenAt: date
        },
        where: { id: input.id }
      });
    })
});
