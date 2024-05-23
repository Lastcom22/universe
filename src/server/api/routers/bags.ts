import { createTRPCRouter, protectedProcedure } from '@/server/api/trpc';
import { z } from 'zod';

export const bagsRouter = createTRPCRouter({
  getAll: protectedProcedure.query(({ ctx }) => {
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
  create: protectedProcedure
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
  update: protectedProcedure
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
  actionMass: protectedProcedure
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
  delete: protectedProcedure
    .input(z.string())
    .mutation(({ ctx, input }) => ctx.prisma.bag.update({ where: { id: input }, data: { active: false } }))
});
