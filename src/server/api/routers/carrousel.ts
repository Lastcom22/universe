import { createTRPCRouter, protectedOrPublicProcedure, protectedProcedure } from '@/server/api/trpc';
import { CarouselItemType, TextAlignType } from '@prisma/client';
import { z } from 'zod';

export const CarrouselRouter = createTRPCRouter({
  getAll: protectedOrPublicProcedure
    .input(
      z.object({
        id: z.array(z.string()),
        visible: z.boolean().optional()
      })
    )
    .query(({ ctx, input }) => {
      return ctx.prisma.cms_carousels.findMany({
        where: {
          id: {
            in: input.id
          },
          active: true,
          visible: input.visible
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
  getById: protectedProcedure
    .input(
      z.object({
        id: z.string()
      })
    )
    .query(({ input, ctx }) => {
      return ctx.prisma.cms_carousels.findFirst({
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
        visible: z.boolean(),
        type: z.enum([CarouselItemType.SLIDE, CarouselItemType.VIDEO]),
        translations: z.array(
          z.object({
            languageId: z.string(),
            info: z.object({
              name: z.string().optional(),
              description: z.string().optional(),
              link: z.string().optional()
            })
          })
        ),
        textAlign: z.enum([TextAlignType.DEFAULT, TextAlignType.TEXT_LEFT, TextAlignType.TEXT_RIGHT])
      })
    )
    .mutation(({ ctx, input }) => {
      return ctx.prisma.cms_carousels.create({
        data: {
          position: input.position,
          translations: {
            createMany: {
              data: input.translations.map((lang) => {
                return {
                  langId: lang.languageId,
                  url: lang.info.link || '',
                  body: lang.info.description || '',
                  title: lang.info.name || ''
                };
              })
            }
          },
          image: input.image,
          visible: input.visible,
          type: input.type,
          textAlign: input.textAlign
        }
      });
    }),

  Update: protectedProcedure
    .input(
      z.object({
        id: z.string(),
        position: z.number(),
        visible: z.boolean(),
        image: z.string().optional(),
        deleteImage: z.boolean(),
        type: z.enum([CarouselItemType.SLIDE, CarouselItemType.VIDEO]),
        translations: z.array(
          z.object({
            languageId: z.string(),
            info: z.object({
              name: z.string().optional(),
              description: z.string().optional(),
              link: z.string().optional()
            })
          })
        ),
        textAlign: z.enum([TextAlignType.DEFAULT, TextAlignType.TEXT_LEFT, TextAlignType.TEXT_RIGHT])
      })
    )
    .mutation(async ({ ctx, input }) => {
      return ctx.prisma.$transaction(async (tx) => {
        await tx.carouselToTranslation.deleteMany({ where: { carouseld: input.id } });

        await tx.cms_carousels.update({
          where: {
            id: input.id
          },
          data: {
            position: input.position,
            visible: input.visible,
            translations: {
              createMany: {
                data: input.translations.map((lang) => {
                  return {
                    langId: lang.languageId,
                    url: lang.info.link || '',
                    body: lang.info.description || '',
                    title: lang.info.name || ''
                  };
                })
              }
            },
            ...(input.deleteImage ? { image: null } : {}),
            ...(input.image ? { image: input.image } : {}),
            type: input.type,
            textAlign: input.textAlign
          }
        });
      });
    }),

  delete: protectedProcedure.input(z.object({ id: z.string() })).mutation(({ ctx, input }) => {
    return ctx.prisma.cms_carousels.update({ where: { id: input.id }, data: { active: false } });
  })
});
