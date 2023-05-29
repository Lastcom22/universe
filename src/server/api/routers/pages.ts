/* eslint-disable @typescript-eslint/no-unsafe-assignment */
import { createTRPCRouter, protectedProcedure } from '@/server/api/trpc';
import { PageTypes } from '@prisma/client';
import { z } from 'zod';

export const pageRouter = createTRPCRouter({
  create: protectedProcedure
    .input(
      z.object({
        title: z.string(),
        path: z.string()
      })
    )
    .mutation(({ ctx, input }) => {
      return ctx.prisma.page.create({
        data: {
          title: input.title,
          path: input.path
        }
      });
    }),
  getByPath: protectedProcedure
    .input(
      z.object({
        id: z.string().optional(),
        path: z.string().optional()
      })
    )
    .query(({ ctx, input }) => {
      return ctx.prisma.page.findFirst({
        where: {
          OR: [{ id: input.id }, { path: input.path }]
        },
        include: {
          widgets: {
            include: {
              widget: true
            }
          }
        }
      });
    }),
  getAll: protectedProcedure
    .input(
      z.object({
        id: z.string().optional(),
        path: z.string().optional()
      })
    )
    .query(({ ctx, input }) => {
      return ctx.prisma.page.findMany({
        where: {
          OR: [{ id: input.id }, { path: input.path }]
        },
        include: {
          widgets: {
            include: {
              widget: true
            }
          }
        }
      });
    }),
  updateWidget: protectedProcedure
    .input(
      z.object({
        id: z.string(),
        widgetId: z.string(),
        content: z.any().optional(),
        position: z.number().optional()
      })
    )
    .mutation(({ ctx, input }) => {
      return ctx.prisma.pageToWidget.update({
        data: {
          ...(input.hasOwnProperty('content') ? { content: input.content } : {}),
          ...(input.hasOwnProperty('position') ? { position: input.position } : {})
        },
        where: {
          pageId_widgetId: {
            pageId: input.id,
            widgetId: input.widgetId
          }
        }
      });
    }),
  update: protectedProcedure
    .input(
      z.object({
        id: z.string(),
        title: z.string().optional(),
        path: z.string().optional(),
        type: z.enum(['PAGE', 'REPOSITORY']).optional(),
        widgets: z.optional(
          z.object({
            id: z.string()
          })
        ),
        action: z.enum(['ADD', 'DEL']).optional()
      })
    )
    .mutation(({ ctx, input }) => {
      const widgetUpdate = input.widgets
        ? input.action === 'ADD'
          ? {
              widgets: {
                connectOrCreate: {
                  where: {
                    pageId_widgetId: {
                      pageId: input.id,
                      widgetId: input.widgets?.id
                    }
                  },
                  create: {
                    widgetId: input.widgets?.id,
                    content: {}
                  }
                }
              }
            }
          : {
              widgets: {
                disconnect: {
                  pageId_widgetId: {
                    pageId: input.id,
                    widgetId: input.widgets?.id
                  }
                }
              }
            }
        : {};

      return ctx.prisma.page.update({
        where: {
          id: input.id
        },
        data: {
          ...widgetUpdate,
          title: input.title,
          path: input.path,
          type: input.type === 'PAGE' ? PageTypes.PAGE : PageTypes.REPOSITORY
        }
      });
    }),
  addRepositoryItem: protectedProcedure
    .input(
      z.object({
        pageId: z.string(),
        position: z.number().optional(),
        image: z.string().optional(),
        translations: z
          .array(
            z.object({
              title: z.string(),
              body: z.string(),
              url: z.string().optional(),
              lang: z.string()
            })
          )
          .optional()
      })
    )
    .mutation(async ({ ctx, input }) => {
      const repositoryItem = await ctx.prisma.pageRepositoryItem.create({
        data: {
          position: input?.position,
          image: input?.image,
          pageId: input?.pageId,
          type: 'LINK'
        }
      });
      return ctx.prisma.$transaction(
        input?.translations?.map((tr) =>
          ctx.prisma.pageItemToTranslation.create({
            data: {
              body: tr.body,
              title: tr.title,
              url: tr.url ?? undefined,
              itemId: repositoryItem.id,
              langId: tr.lang
            }
          })
        )
      );
    }),
  addRepositoryFile: protectedProcedure
    .input(
      z.object({
        pageId: z.string(),
        position: z.number().optional(),
        attachment: z.object({
          name: z.string(),
          size: z.string(),
          type: z.string(),
          path: z.string()
        }),
        translations: z
          .array(
            z.object({
              title: z.string(),
              body: z.string(),
              url: z.string().optional(),
              lang: z.string()
            })
          )
          .optional()
      })
    )
    .mutation(async ({ ctx, input }) => {
      const repositoryItem = await ctx.prisma.pageRepositoryItem.create({
        data: {
          position: input?.position,
          pageId: input?.pageId,
          type: 'ATTACHMENT'
        }
      });
      return ctx.prisma.$transaction([
        ...input?.translations?.map((tr) =>
          ctx.prisma.pageItemToTranslation.create({
            data: {
              body: tr.body,
              title: tr.title,
              url: tr.url ?? undefined,
              itemId: repositoryItem.id,
              langId: tr.lang
            }
          })
        ),
        ctx.prisma.pageRepositoryItemAttachment.create({
          data: {
            name: input.attachment.name,
            size: input.attachment.size,
            type: input.attachment.type,
            path: input.attachment.path,
            itemId: repositoryItem.id
          }
        })
      ]);
    }),
  removeRepositoryItem: protectedProcedure
    .input(z.object({
      id: z.string()
    }))
    .mutation(({ ctx, input }) => {
      return ctx.prisma.pageRepositoryItem.delete({
        where: {
          id: input.id
        }
      });
    })
});
