import { z } from 'zod';
import { createTRPCRouter, protectedProcedure } from '@/server/api/trpc';

export const permissionRouter = createTRPCRouter({
  getAll: protectedProcedure.query(({ ctx }) => {
    return ctx.prisma.permission.findMany();
  }),

  get: protectedProcedure.input(z.object({ id: z.string() })).query(({ ctx, input }) => {
    return ctx.prisma.permission.findUnique({
      where: {
        id: input.id
      }
    });
  }),
  create: protectedProcedure
    .input(
      z.object({
        name: z.string(),
        identification: z.string(),
        rolesId: z.array(z.string()),
        usersId: z.array(z.string())
      })
    )
    .mutation(({ ctx, input }) => {
      const { rolesId, usersId, ...data } = input;

      const permission = {
        ...data,
        roles: {
          connect: rolesId.map((r) => ({ id: r }))
        },
        users: {
          connect: usersId.map((u) => ({ id: u }))
        }
      };

      return ctx.prisma.permission.create({ data: permission });
    }),
  update: protectedProcedure
    .input(
      z.object({
        id: z.string(),
        name: z.string(),
        identification: z.string(),
        rolesToDelete: z.array(z.string()),
        rolesToAdd: z.array(z.string()),
        usersToDelete: z.array(z.string()),
        usersToAdd: z.array(z.string())
      })
    )
    .mutation(({ ctx, input }) => {
      const { rolesToDelete, rolesToAdd, usersToDelete, usersToAdd, id, ...data } = input;

      const permission = {
        ...data,
        roles: {
          connect: rolesToAdd.map((r) => ({ id: r })),
          disconnect: rolesToDelete.map((r) => ({ id: r }))
        },
        users: {
          connect: usersToAdd.map((u) => ({ id: u })),
          disconnect: usersToDelete.map((r) => ({ id: r }))
        }
      };

      return ctx.prisma.permission.update({ data: permission, where: {id: id} });
    }),
});
