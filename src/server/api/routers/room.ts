import { createTRPCRouter, protectedProcedure } from '@/server/api/trpc';
import { z } from 'zod';
import { RoomAccess } from '@prisma/client';

export const roomRouter = createTRPCRouter({
  getAll: protectedProcedure.query(({ ctx }) => {
    return ctx.prisma.room.findMany();
  }),
  get: protectedProcedure.input(z.object({ id: z.string() })).query(({ ctx, input }) => {
    return ctx.prisma.room.findUniqueOrThrow({
      where: {
        id: input.id
      },
      include: {
        ideas: {
          include: {
            authors: true,
            createdBy: true,
            comments: true,
            category: true,
            status: true,
            tags: true,
            userInteractions: true
          }
        },
        users: true,
        contest: {
          include: {
            room: true,
            ideas: {
              include: {
                idea: {
                  include: {
                    createdBy: true,
                    category: true,
                    status: true,
                    comments: true,
                    userInteractions: true,
                    authors: true,
                    tags: true
                  }
                }
              }
            },
            categories: true
          }
        }
      }
    })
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
    }),
  addParticipants: protectedProcedure.input(z.object({ id: z.string(), participants: z.array(z.string()) })).mutation(({ ctx, input }) => {
    const { participants, ...data } = input;

    const room = {
      ...data,
      participants: {
        connect: participants.map((user) => { return { id: user } })
      }
    }
    return ctx.prisma.room.update({
      data: {
        users: room.participants
      },
      where: {
        id: data.id
      }
    })
  }),
  leaveRoom: protectedProcedure
    .input(
      z.object({
        id: z.string(),
        user: z.string()
      })
    )
    .mutation(({ ctx, input }) => {
      const { user, ...data } = input;
      const room = {
        ...data,
        user: {
          disconnect: { id: user }
        }
      }
      return ctx.prisma.room.update({
        data: {
          users: room.user
        },
        where: {
          id: data.id
        }
      })
    })
});
