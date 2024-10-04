import { z } from 'zod';
import { createTRPCRouter, protectedProcedureAdmin, publicProcedure } from '@/server/api/trpc';
import { RoleName } from '@prisma/client';
import { nullifyPassword } from '@/utils/excludePassword';

export const roleRouter = createTRPCRouter({
  getAll: publicProcedure.query(({ ctx }) => {
    return ctx.prisma.role.findMany();
  }),

  get: publicProcedure
    .input(
      z.object({
        id: z.string().optional(),
        name: z.enum([RoleName.ADMIN, RoleName.USER, RoleName.EXPERT, RoleName.BACKOFFICE, RoleName.CMS]).optional()
      })
    )
    .query(async ({ ctx, input }) => {
      const result = await ctx.prisma.role.findFirst({
        where: {
          OR: [{ id: input.id }, { name: input.name }]
        },
        include: {
          users: true,
          permissions: true
        }
      });

      result?.users.forEach((u) => {
        nullifyPassword(u);
      });

      return result;
    }),

  update: protectedProcedureAdmin
    .input(
      z.object({
        id: z.string(),
        listToAddUsers: z.array(z.string()),
        listToDeleteUsers: z.array(z.string()),
        listToAddPermissions: z.array(z.string()),
        listToDeletePermissions: z.array(z.string())
      })
    )
    .mutation(({ ctx, input }) => {
      const { id, listToAddPermissions, listToDeletePermissions, listToAddUsers, listToDeleteUsers, ...data } = input;

      const role = {
        ...data,
        users: {
          connect: listToAddUsers.map((a) => ({ id: a })),
          disconnect: listToDeleteUsers?.map((a) => ({ id: a }))
        },
        permissions: {
          connect: listToAddPermissions.map((a) => ({ id: a })),
          disconnect: listToDeletePermissions?.map((a) => ({ id: a }))
        }
      };

      return ctx.prisma.role.update({ data: role, where: { id: id } });
    })
});
