/* eslint-disable @typescript-eslint/no-floating-promises */
import { z } from 'zod';

import { createTRPCRouter, protectedProcedure } from '@/server/api/trpc';
import createObjectLog from '@/utils/logs/createObjectLog';

export const usersRouter = createTRPCRouter({
  getAll: protectedProcedure
    .input(
      z
        .object({
          take: z.number().optional(),
          skip: z.number().optional(),
          where: z
            .object({
              email: z.object({ contains: z.string() }).optional(),

              // Begin filter by experts
              categories: z
                .object({
                  some: z
                    .object({
                      id: z
                        .object({
                          in: z.array(z.string()).optional()
                        })
                        .optional()
                    })
                    .optional()
                })
                .optional(),
              // End filter by experts

              // Begin filter by being part of the object
              OR: z
                .array(
                  z.object({
                    rooms: z
                      .object({
                        some: z
                          .object({
                            id: z
                              .object({
                                in: z.array(z.string()).optional()
                              })
                              .optional()
                          })
                          .optional()
                      })
                      .optional(),
                    contests: z
                      .object({
                        some: z
                          .object({
                            id: z
                              .object({
                                in: z.array(z.string()).optional()
                              })
                              .optional()
                          })
                          .optional()
                      })
                      .optional(),
                    ideas: z
                      .object({
                        some: z
                          .object({
                            id: z
                              .object({
                                in: z.array(z.string()).optional()
                              })
                              .optional()
                          })
                          .optional()
                      })
                      .optional()
                  })
                )
                .optional()
              // End filter by being part of the object
            })
            .optional()
        })
        .optional()
    )
    .query(({ ctx, input }) => {
      return ctx.prisma.$transaction([
        ctx.prisma.user.findMany({
          take: input?.take ?? 100,
          skip: input?.skip ?? 0,
          where: input?.where,
          include: {
            ideas: true
          }
        }),
        ctx.prisma.user.count()
      ]);
    }),
  me: protectedProcedure.query(({ ctx }) => {
    return ctx.prisma.user.findUniqueOrThrow({
      where: {
        id: ctx.session.user.id
      },
      include: {
        details: true,
        ideas: true,
        categories: true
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
        categories: true,
        rooms: true,
        subscriptions: {
          include: {
            idea: {
              include: {
                authors: true,
                createdBy: true,
                comments: {
                  include: {
                    user: true,
                    idea: true
                  }
                },
                category: true,
                tags: true,
                userInteractions: true
              }
            }
          }
        },
        ideas: {
          include: {
            authors: true,
            createdBy: true,
            comments: true,
            category: true,
            tags: true,
            userInteractions: true
          }
        }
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
      return ctx.prisma.$transaction(async (tx) => {
        const user = await tx.user.findUnique({ where: { id: input.id } });
        const userUpdated = await tx.user.update({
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
        createObjectLog({
          tx: tx,
          oldFields: JSON.stringify(user),
          newFields: JSON.stringify(userUpdated),
          objectId: input.id,
          objectType: 'User',
          userId: ctx.session.user.id
        });
        return userUpdated;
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
