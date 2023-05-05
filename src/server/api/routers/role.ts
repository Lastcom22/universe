import { z } from 'zod'
import { createTRPCRouter, protectedProcedure } from '@/server/api/trpc';
import { RoleName } from '@prisma/client';

export const roleRouter = createTRPCRouter({
  getAll: protectedProcedure.query(({ ctx }) => {
    return ctx.prisma.role.findMany();
  }),

  get: protectedProcedure.input(z.object({id: z.string().optional(), name: z.enum([RoleName.ADMIN, RoleName.USER, RoleName.EXPERT, RoleName.BACKOFFICE, RoleName.CMS]).optional() })).query(({ctx, input}) => {
    return ctx.prisma.role.findFirst({
        where: {
            OR: [{id: input.id}, {name: input.name}]     
        },
        include: {
            users: true,
            permissions: true
          }
    }
    );
  }),

  update: protectedProcedure
    .input(
      z.object({
        id: z.string(),
        listToAddUsers: z.array(z.string()),
        listToDeleteUsers: z.array(z.string()),
        listToAddPermissions: z.array(z.string()),
        listToDeletePermissions: z.array(z.string()),
      })
    )
    .mutation(({ ctx, input }) => {
      const { id, listToAddPermissions, listToDeletePermissions, listToAddUsers, listToDeleteUsers, ...data } = input;

      const role = {
        ...data,
        users: {
            connect: listToAddUsers.map((a) => {
              return { id: a };
            }),
            disconnect: listToDeleteUsers?.map((a) => {return {id: a}})
          },
          permissions: {
            connect: listToAddPermissions.map((a) => {
              return { id: a };
            }),
            disconnect: listToDeletePermissions?.map((a) => {return {id: a}})
          }
        }

      return ctx.prisma.role.update({ data: role, where: { id: id } });
    })
  
}); 
