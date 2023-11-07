import { createTRPCRouter, protectedProcedure } from '@/server/api/trpc';
import { CarouselItemType, TextAlignType } from '@prisma/client';
import { z } from 'zod';

export const CarrouselRouter = createTRPCRouter({
  getAll: protectedProcedure.query(({ ctx }) => {
    return ctx.prisma.cms_carousels.findMany({
      where: {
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

  create: protectedProcedure
    .input(
      z.object({
        position: z.number(),
        image: z.string().optional(),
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
          type: input.type,
          textAlign: input.textAlign
        }
      });
    }),

  delete: protectedProcedure.input(z.string()).mutation(({ ctx, input }) => {
    return ctx.prisma.ranking.delete({ where: { id: input } });
  })
});
