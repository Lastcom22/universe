/* eslint-disable @typescript-eslint/no-unsafe-call */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable @typescript-eslint/no-unsafe-return */
import { createTRPCRouter, protectedProcedure, publicProcedure } from '@/server/api/trpc';
import { CmsMenuItemType } from '@prisma/client';
import { z } from 'zod';

export const cmsMenuItemRouter = createTRPCRouter({
  getAll: publicProcedure.query(({ ctx }) => {
    return ctx.prisma.cmsMenuItem.findMany();
  }),
  getAllMenuItems: publicProcedure.query(({ ctx }) => {
    return ctx.prisma.cmsMenuItem.findMany({ where: { type: CmsMenuItemType.MENU_ITEM }, orderBy: {position: "asc"} });
  }),
  getAllIdeation: publicProcedure.query(({ ctx }) => {
    return ctx.prisma.cmsMenuItem.findMany({ where: { type: CmsMenuItemType.IDEATION_ITEM } });
  }),
  create: protectedProcedure
    .input(
      z.object({
        title: z.string(),
        url: z.string().optional(),
        position: z.number().optional(),
        translations: z.any(),
        parent: z.string().optional()
      })
    )
    .mutation(({ ctx, input }) => {
      return ctx.prisma.cmsMenuItem.create({
        data: {
          title: input.title,
          ...(input.hasOwnProperty('url') && input.url ? { url: input.url } : {}),
          ...(input.hasOwnProperty('position') ? { position: input.position } : {}),
          ...(input.hasOwnProperty('parent') && input.parent
            ? {
                parent: {
                  connect: {
                    id: input.parent
                  }
                }
              }
            : {}),
          ...(input.hasOwnProperty('translations') && input.translations
            ? {
                translations: {
                  createMany: {
                    data: input.translations.map((tr: { text: string; langId: string }) => ({
                      text: tr.text,
                      langId: tr.langId
                    }))
                  }
                }
              }
            : {})
        }
      });
    }),
  update: protectedProcedure
    .input(
      z.object({
        id: z.string(),
        title: z.string(),
        url: z.string().optional(),
        position: z.number().optional(),
        translations: z.any(),
        parent: z.string().optional()
      })
    )
    .mutation(({ ctx, input }) => {      
      return ctx.prisma.$transaction([
        ctx.prisma.cmsMenuItem.update({
        where: { id: input.id },
        data: {
          title: input.title,
          ...(input.hasOwnProperty('url') && input.url ? { url: input.url } : {}),
          ...(input.hasOwnProperty('position') ? { position: input.position } : {}),
          ...(input.hasOwnProperty('parent') && input.parent
            ? {
                parent: {
                  connect: {
                    id: input.parent
                  }
                }
              }
            : {})          
        }
      }),
      ...(input.hasOwnProperty('translations') && input.translations
            ? input.translations.map((tr: {text: string, langId: string}) =>
              ctx.prisma.cmsMenuItemTranslations.update({
                data: {
                  text: tr.text,
                  langId: tr.langId
                },
                where: {
                  itemId_langId: {
                    itemId:input.id,
                    langId:tr.langId
                  }
                }
              })
            )
            : [])
      
    ]);
    })
});
