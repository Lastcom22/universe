import { z } from 'zod';
import { createTRPCRouter, protectedProcedureAdmin } from '@/server/api/trpc';

export const permissionRouter = createTRPCRouter({
  getAll: protectedProcedureAdmin
    .input(
      z
        .object({
          take: z.number().optional(),
          skip: z.number().optional(),
          filterName: z.string().optional()
        })
        .optional()
    )
    .query(({ ctx, input }) => {
      const where = input?.filterName
        ? { OR: [{ name: { contains: input.filterName } }, { identifier: { contains: input.filterName } }] }
        : undefined;

      return ctx.prisma.$transaction([
        ctx.prisma.permission.findMany({
          take: input?.take ?? 100,
          skip: input?.skip ?? 0,
          where
        }),
        ctx.prisma.permission.count({
          where
        })
      ]);
    }),

  get: protectedProcedureAdmin.input(z.object({ id: z.string() })).query(({ ctx, input }) => {
    return ctx.prisma.permission.findUnique({
      where: {
        id: input.id
      },
      include: {
        roles: true,
        users: true
      }
    });
  }),
  create: protectedProcedureAdmin
    .input(
      z.object({
        name: z.string(),
        identifier: z.string(),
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
  update: protectedProcedureAdmin
    .input(
      z.object({
        id: z.string(),
        name: z.string(),
        identifier: z.string(),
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

      return ctx.prisma.permission.update({ data: permission, where: { id: id } });
    }),
  delete: protectedProcedureAdmin
    .input(
      z.object({
        id: z.string()
      })
    )
    .mutation(({ ctx, input }) => {
      return ctx.prisma.permission.delete({ where: { id: input.id } });
    })
});
