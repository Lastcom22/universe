import { createTRPCRouter, protectedOrPublicProcedure, protectedProcedure } from '@/server/api/trpc';
import { z } from 'zod';

export const CardWidget = createTRPCRouter({
  getAll: protectedOrPublicProcedure
    .input(
      z.object({
        id: z.array(z.string())
      })
    )
    .query(({ ctx, input }) => {
      return ctx.prisma.cardWidget.findMany({
        where: {
          id: {
            in: input.id
          },
          active: true
        },
        orderBy: {
          position: 'asc'
        },
        include: {
          translations: {
            include: {
              lang: true
            }
          }
        }
      });
    }),
  getById: protectedOrPublicProcedure
    .input(
      z.object({
        id: z.string()
      })
    )
    .query(({ input, ctx }) => {
      return ctx.prisma.cardWidget.findUnique({
        where: {
          id: input.id
        },
        include: {
          translations: {
            include: {
              lang: true
            }
          }
        }
      });
    }),

  create: protectedProcedure
    .input(
      z.object({
        position: z.number(),
        image: z.string().optional(),
        openNewWindows: z.boolean().optional(),
        translations: z.array(
          z.object({
            languageId: z.string(),
            info: z.object({
              name: z.string().optional(),
              description: z.string().optional(),
              link: z.string().optional(),
              titleLink: z.string().optional()
            })
          })
        )
      })
    )
    .mutation(({ ctx, input }) => {
      return ctx.prisma.cardWidget.create({
        data: {
          position: input.position,
          translations: {
            createMany: {
              data: input.translations.map((lang) => {
                return {
                  langId: lang.languageId,
                  url: lang.info.link || '',
                  body: lang.info.description || '',
                  title: lang.info.name || '',
                  titleUrl: lang.info.titleLink || ''
                };
              })
            }
          },
          image: input.image,
          openNewPage: input.openNewWindows
        }
      });
    }),

  Update: protectedProcedure
    .input(
      z.object({
        id: z.string(),
        position: z.number(),
        image: z.string().optional(),
        deleteImage: z.boolean(),
        openNewWindows: z.boolean().optional(),
        translations: z.array(
          z.object({
            languageId: z.string(),
            info: z.object({
              name: z.string().optional(),
              description: z.string().optional(),
              link: z.string().optional(),
              titleLink: z.string().optional()
            })
          })
        )
      })
    )
    .mutation(async ({ ctx, input }) => {
      return ctx.prisma.$transaction(async (tx) => {
        await tx.translationsCardWidget.deleteMany({ where: { cardWidgetId: input.id } });

        await tx.cardWidget.update({
          where: {
            id: input.id
          },
          data: {
            position: input.position,
            translations: {
              createMany: {
                data: input.translations.map((lang) => {
                  return {
                    langId: lang.languageId,
                    url: lang.info.link || '',
                    body: lang.info.description || '',
                    title: lang.info.name || '',
                    titleUrl: lang.info.titleLink || ''
                  };
                })
              }
            },
            ...(input.deleteImage ? { image: null } : {}),
            ...(input.image ? { image: input.image } : {}),
            openNewPage: input.openNewWindows
          }
        });
      });
    }),

  delete: protectedProcedure.input(z.object({ id: z.string() })).mutation(({ ctx, input }) => {
    return ctx.prisma.cms_carousels.update({ where: { id: input.id }, data: { active: false } });
  })
});
