import { createTRPCRouter, protectedProcedureAdmin } from '@/server/api/trpc';
import { z } from 'zod';

export const bagsRouter = createTRPCRouter({
  getAll: protectedProcedureAdmin.query(({ ctx }) => {
    return ctx.prisma.bag.findMany({
      where: {
        active: true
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
        },
        bagInfo: {
          include: {
            language: true
          }
        }
      }
    });
  }),
  getAnalitics: protectedProcedureAdmin
    .input(
      z.object({
        id: z.string(),
        gte: z.string().optional(),
        lte: z.string().optional()
      })
    )
    .query(({ ctx, input }) => {
      return ctx.prisma.bag.findUnique({
        where: {
          id: input.id,

        },
        select: {
          bagInfo: {
            select: {
             id: true,
             languageId: true,
             name: true
            }
          },
          ideas: {
            where: {
              active: true,
              state: 'PUBLISHED',
              createdAt: {
                gte: input?.gte,
                lte: input?.lte
              }},
              select: {
                id: true,
                createdAt: true,
                updatedAt: true,
                ideaToContest: {
                  select: {
                    contestId: true
                  }
                },
                status: {
                  select: {
                    id: true,
                    LifeCycleGroup: {
                      select: {
                        order: true
                      }
                    }
                  }
                }
              }
          }
        }
      });
    }),
  getAllAnalyticsActive: protectedProcedureAdmin
    .input(
      z
        .object({
          gte: z.string().optional(),
          lte: z.string().optional()
        })
        .optional()
    )
    .query(({ ctx, input }) => {
      return ctx.prisma.bag.findMany({
        where: {
          active: true,
          ideas: {
            some: {
              createdAt: {
                gte: input?.gte,
                lte: input?.lte
              }
            }
          }
        },
        select: {
          id: true,
          bagInfo: {
            select: {
              languageId: true,
              name: true
            }
          }
        }
      });
    }),
  create: protectedProcedureAdmin
    .input(
      z.object({
        ideavisible: z.boolean().optional(),
        blockVotes: z.boolean().optional(),
        blockComments: z.boolean().optional(),
        blockEdit: z.boolean().optional(),
        hideIdeasInSearchSimilar: z.boolean().optional(),
        bagInfo: z.array(
          z.object({
            languageId: z.string(),
            info: z.object({
              name: z.string().optional(),
              description: z.string().optional()
            })
          })
        )
      })
    )
    .mutation(async ({ ctx, input }) => {
      const info = {
        ...input,
        bagInfo: {
          createMany: {
            data: input.bagInfo.map((i) => {
              return {
                name: i.info.name ?? '',
                description: i.info.description ?? '',
                languageId: i.languageId
              };
            })
          }
        }
      };

      return ctx.prisma.bag.create({
        data: info
      });
    }),
  update: protectedProcedureAdmin
    .input(
      z.object({
        id: z.string(),
        ideavisible: z.boolean().optional(),
        blockVotes: z.boolean().optional(),
        blockComments: z.boolean().optional(),
        blockEdit: z.boolean().optional(),
        hideIdeasInSearchSimilar: z.boolean().optional(),
        bagInfo: z.array(
          z.object({
            languageId: z.string(),
            info: z.object({
              name: z.string().optional(),
              description: z.string().optional()
            })
          })
        )
      })
    )
    .mutation(async ({ ctx, input }) => {
      const { id, ...data } = input;
      await ctx.prisma.bagToLanguage.deleteMany({
        where: {
          bagId: id
        }
      });
      const info = {
        ...data,
        bagInfo: {
          createMany: {
            data: input.bagInfo.map((i) => {
              return {
                name: i.info.name ?? '',
                description: i.info.description ?? '',
                languageId: i.languageId
              };
            })
          }
        }
      };

      return ctx.prisma.bag.update({
        data: info,
        where: {
          id: id
        }
      });
    }),
  actionMass: protectedProcedureAdmin
    .input(
      z.object({
        idBag: z.string(),
        idIdeas: z.array(z.string()),
        deleteBag: z.boolean()
      })
    )
    .mutation(({ ctx, input }) => {
      const { idBag, idIdeas, deleteBag } = input;

      return ctx.prisma.$transaction(async (tx) => {
        const updateData = deleteBag ? { bagId: null } : { bagId: idBag };

        await tx.idea.updateMany({
          where: {
            id: {
              in: idIdeas
            }
          },
          data: updateData
        });
      });
    }),
  delete: protectedProcedureAdmin
    .input(z.string())
    .mutation(({ ctx, input }) => ctx.prisma.bag.update({ where: { id: input }, data: { active: false } }))
});
