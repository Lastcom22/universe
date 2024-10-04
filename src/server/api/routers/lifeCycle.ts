import { createTRPCRouter, protectedProcedure, protectedProcedureAdmin } from '@/server/api/trpc';
import { z } from 'zod';

export const lifeCycleRouter = createTRPCRouter({
  getAll: protectedProcedure.query(({ ctx }) => {
    return ctx.prisma.lifeCycle.findMany({
      where: {
        active: true
      },
      orderBy: {
        order: 'asc'
      },
      include: {
        _count: {
          select: {
            ideas: {
              where: {
                active: true,
                state: 'PUBLISHED'
              }
            }
          }
        }
      }
    });
  }),

  getAllFromExpert: protectedProcedure.query(async ({ ctx }) => {
    const userIdSession = ctx.session.user.id;

    const userSession = await ctx.prisma.user.findUnique({
      where: {
        id: userIdSession
      },
      include: {
        categories: true,
        contests: true
      }
    });

    if (!userSession) return;

    return ctx.prisma.lifeCycle.findMany({
      where: {
        active: true
      },
      include: {
        _count: {
          select: {
            ideas: {
              where: {
                active: true,
                state: 'PUBLISHED',
                OR: [
                  {
                    AND: [
                      {
                        ideaToContest: {
                          none: {}
                        },
                        categoryId: {
                          in: userSession.categories.map((category) => category.id)
                        }
                      }
                    ]
                  },
                  {
                    ideaToContest: {
                      some: {
                        contest: {
                          id: {
                            in: userSession.contests.map((contest) => contest.id)
                          }
                        }
                      }
                    }
                  }
                ]
              }
            }
          }
        }
      }
    });
  }),

  getAllRangeAnalytics: protectedProcedure
    .input(
      z
        .object({
          gte: z.string().optional(),
          lte: z.string().optional()
        })
        .optional()
    )
    .query(({ ctx, input }) => {
      return ctx.prisma.lifeCycle.findMany({
        where: {
          active: true
        },
        select: {
          id: true,
          name: true,
          LifeCycleGroup: {
            select: {
              order: true
            }
          },
          _count: {
            select: {
              ideas: {
                where: {
                  active: true,
                  state: 'PUBLISHED',
                  createdAt: {
                    gte: input?.gte,
                    lte: input?.lte
                  }
                }
              }
            }
          }
        }
      });
    }),

  create: protectedProcedure
    .input(
      z.object({
        languagesInfo: z.array(
          z.object({
            languageId: z.string(),
            info: z.object({
              defaultText: z.string().optional(),
              defaultEmailText: z.string().optional(),
              defaultSubject: z.string().optional(),
              defaultLink: z.string().optional()
            })
          })
        ),
        name: z.string(),
        active: z.boolean(),
        title: z.string(),
        order: z.number(),
        hideIdeas: z.boolean(),
        LifeCycleGroupId: z.string(),
        vote: z.boolean(),
        edit: z.boolean(),
        contribute: z.boolean(),
        image: z.string().optional(),
        Comment: z.boolean()
      })
    )
    .mutation(async ({ ctx, input }) => {
      return ctx.prisma.$transaction(async (tx) => {
        const lifeCycle = await tx.lifeCycle.create({
          data: {
            comment: input.Comment,
            vote: input.vote,
            order: input.order,
            edit: input.edit,
            hideIdeas: input.hideIdeas,
            contribute: input.contribute,
            LifeCycleGroupId: input.LifeCycleGroupId,
            name: input.title,
            ...(input.image ? { image: input.image } : {})
          }
        });

        await tx.notification.create({
          data: {
            code: lifeCycle.id,
            name: input.name,
            oneTimeNotification: false,
            active: input.active,
            info: {
              createMany: {
                data: input.languagesInfo.map((lang) => {
                  return {
                    languageId: lang.languageId,
                    defaultText: lang.info.defaultText ?? '',
                    defaultEmailText: lang.info.defaultEmailText ?? '',
                    defaultSubject: lang.info.defaultSubject ?? '',
                    defaultLink: lang.info.defaultLink ?? ''
                  };
                })
              }
            }
          }
        });
      });
    }),

  update: protectedProcedure
    .input(
      z.object({
        id: z.string(),
        idNotification: z.string(),
        languagesInfo: z.array(
          z.object({
            languageId: z.string(),
            info: z.object({
              defaultText: z.string().optional(),
              defaultEmailText: z.string().optional(),
              defaultSubject: z.string().optional(),
              defaultLink: z.string().optional()
            })
          })
        ),
        active: z.boolean(),
        title: z.string(),
        hideIdeas: z.boolean(),
        order: z.number(),
        LifeCycleGroupId: z.string(),
        vote: z.boolean(),
        edit: z.boolean(),
        contribute: z.boolean(),
        image: z.string().optional(),
        deleteImage: z.boolean(),
        Comment: z.boolean()
      })
    )
    .mutation(({ ctx, input }) => {
      return ctx.prisma.$transaction(async (tx) => {
        await tx.notificationToLanguage.deleteMany({ where: { notificationId: input.idNotification } });
        await tx.lifeCycle.update({
          where: {
            id: input.id
          },
          data: {
            comment: input.Comment,
            vote: input.vote,
            edit: input.edit,
            order: input.order,
            hideIdeas: input.hideIdeas,
            contribute: input.contribute,
            LifeCycleGroupId: input.LifeCycleGroupId,
            name: input.title,
            ...(input.deleteImage ? { image: null } : {}),
            ...(input.image ? { image: input?.image } : {})
          }
        });
        await tx.notification.update({
          where: {
            id: input.idNotification
          },
          data: {
            oneTimeNotification: false,
            active: input.active,
            info: {
              createMany: {
                data: input.languagesInfo.map((lang) => {
                  return {
                    languageId: lang.languageId,
                    defaultText: lang.info.defaultText ?? '',
                    defaultEmailText: lang.info.defaultEmailText ?? '',
                    defaultSubject: lang.info.defaultSubject ?? '',
                    defaultLink: lang.info.defaultLink ?? ''
                  };
                })
              }
            }
          }
        });
      });
    }),

  delete: protectedProcedure.input(z.string()).mutation(({ ctx, input }) => {
    return ctx.prisma.lifeCycle.update({ where: { id: input }, data: { active: false } });
  }),

  deleteMass: protectedProcedureAdmin
    .input(
      z.object({
        idStatus: z.array(z.string())
      })
    )
    .mutation(({ ctx, input }) => {
      const { idStatus } = input;
      return ctx.prisma.$transaction(async (tx) => {
        await Promise.all(
          idStatus.map(async (st) => {
            await tx.lifeCycle.update({
              where: {
                id: st
              },
              data: {
                active: false
              }
            });
          })
        );
      });
    })
});
