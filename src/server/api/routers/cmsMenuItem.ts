/* eslint-disable @typescript-eslint/no-unsafe-call */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable @typescript-eslint/no-unsafe-return */
import { createTRPCRouter, protectedProcedure, publicProcedure } from '@/server/api/trpc';
import { isAuthorizedForCms } from '@/utils/permissions/cms';
import { CmsMenuItemType } from '@prisma/client';
import { z } from 'zod';

export const cmsMenuItemRouter = createTRPCRouter({
  getAll: publicProcedure.query(({ ctx }) => {
    return ctx.prisma.cmsMenuItem.findMany({ where: { active: true }, orderBy: { position: 'asc' } });
  }),
  getAllMenuItems: publicProcedure.query(({ ctx }) => {
    return ctx.prisma.cmsMenuItem.findMany({
      where: { type: CmsMenuItemType.MENU_ITEM, active: true },
      orderBy: { position: 'asc' },
      include: {
        children: {
          where: {
            active: true
          },
          include: {
            translations: {
              include: {
                lang: true
              }
            }
          }
        },
        translations: {
          include: {
            lang: true
          }
        }
      }
    });
  }),
  getAllIdeation: publicProcedure.query(({ ctx }) => {
    return ctx.prisma.cmsMenuItem.findMany({ where: { type: CmsMenuItemType.IDEATION_ITEM, active: true } });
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
      if (!isAuthorizedForCms({ role: ctx.session.user.role?.name })) throw new Error('You are not authorized to use this');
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
      if (!isAuthorizedForCms({ role: ctx.session.user.role?.name })) throw new Error('You are not authorized to use this');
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
          ? input.translations.map((tr: { text: string; langId: string }) =>
              ctx.prisma.cmsMenuItemTranslations.update({
                data: {
                  text: tr.text,
                  langId: tr.langId
                },
                where: {
                  itemId_langId: {
                    itemId: input.id,
                    langId: tr.langId
                  }
                }
              })
            )
          : [])
      ]);
    }),
  createFooter: protectedProcedure
    .input(
      z.object({
        url: z.string().optional(),
        position: z.number().optional(),
        translations: z.any()
      })
    )
    .mutation(({ ctx, input }) => {
      if (!isAuthorizedForCms({ role: ctx.session.user.role?.name })) throw new Error('You are not authorized to use this');
      return ctx.prisma.cmsFooterMenuItem.create({
        data: {
          ...(input.hasOwnProperty('position') ? { position: input.position } : {}),
          ...(input.hasOwnProperty('translations') && input.translations
            ? {
                translations: {
                  createMany: {
                    data: input.translations.map((tr: { name: string; langId: string }) => ({
                      name: tr.name,
                      url: input.url,
                      langId: tr.langId
                    }))
                  }
                }
              }
            : {})
        }
      });
    }),
  updateFooter: protectedProcedure
    .input(
      z.object({
        id: z.string(),
        url: z.string().optional(),
        position: z.number().optional(),
        translations: z.any()
      })
    )
    .mutation(({ ctx, input }) => {
      if (!isAuthorizedForCms({ role: ctx.session.user.role?.name })) throw new Error('You are not authorized to use this');
      return ctx.prisma.$transaction([
        ctx.prisma.cmsFooterMenuItem.update({
          where: { id: input.id },
          data: {
            ...(input.hasOwnProperty('position') ? { position: input.position } : {})
          }
        }),
        ...(input.hasOwnProperty('translations') && input.translations
          ? input.translations.map((tr: { name: string; langId: string; url: string }) =>
              ctx.prisma.cmsFooterMenuItemTranslations.update({
                data: {
                  name: tr.name,
                  url: tr.url,
                  langId: tr.langId
                },
                where: {
                  itemId_langId: {
                    itemId: input.id,
                    langId: tr.langId
                  }
                }
              })
            )
          : [])
      ]);
    }),
  delete: protectedProcedure.input(z.string()).mutation(({ ctx, input }) => {
    if (!isAuthorizedForCms({ role: ctx.session.user.role?.name })) throw new Error('You are not authorized to use this');
    return ctx.prisma.cmsMenuItem.update({ data: { active: false }, where: { id: input } });
  }),
  deleteFooter: protectedProcedure.input(z.string()).mutation(({ ctx, input }) => {
    if (!isAuthorizedForCms({ role: ctx.session.user.role?.name })) throw new Error('You are not authorized to use this');
    return ctx.prisma.cmsFooterMenuItem.update({ where: { id: input }, data: { active: false } });
  }),
  getFooter: publicProcedure.query(({ ctx }) => {
    return ctx.prisma.cmsFooterMenuItem.findMany({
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
  })
});
