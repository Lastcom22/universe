import { z } from 'zod';

import { createTRPCRouter, protectedProcedure } from '@/server/api/trpc';

export const usersRouter = createTRPCRouter({
  getAll: protectedProcedure.query(({ ctx }) => {
    return ctx.prisma.user.findMany();
  }),
  me: protectedProcedure.query(({ ctx }) => {
    return ctx.prisma.user.findUniqueOrThrow({
      where: {
        id: ctx.session.user.id
      },
      include: {
        details: true,
        ideas: true,
        categories: true,
      }
    });
  }),
  get: protectedProcedure.input(z.object({ id: z.string() })).query(({ ctx, input }) => {
    return ctx.prisma.user.findUniqueOrThrow({
      where: {
        id: input.id
      },
      include: {
        details: true,
        ideas: true,
        categories: true,
      }
    });
  }),
  update: protectedProcedure
    .input(
      z.object({
        id: z.string(),
        name: z.string().optional(),
        email: z.string().optional(),
        details: z.object({
          firstName: z.string().optional(),
          firstLastName: z.string().optional(),
          secondLastName: z.string().optional(),
          language: z.string().optional()
        })
      })
    )
    .mutation(({ ctx, input }) => {
      const { id, details, ...data } = input;

      return ctx.prisma.user.update({
        data: {
          ...data,
          details: {
            upsert: {
              create: details,
              update: details
            }
          }
        },
        where: {
          id
        }
      });
    }),
  isAuthorized: protectedProcedure
    .input(
      z.object({
        permissionIdentifier: z.string()
      })
    )
    .query(({ ctx, input }) => {
      const { permissionIdentifier } = input;
      return ctx.prisma.user
        .findFirst({
          where: {
            id: ctx.session.user.id,
            OR: [
              {
                permissions: {
                  some: {
                    identifier: permissionIdentifier
                  }
                }
              },
              {
                role: {
                  permissions: {
                    some: {
                      identifier: permissionIdentifier
                    }
                  }
                }
              }
            ]
          }
        })
        .then((val) => {
          return !!val;
        });
    })
});
