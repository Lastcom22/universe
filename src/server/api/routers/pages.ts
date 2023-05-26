/* eslint-disable @typescript-eslint/no-unsafe-assignment */
import { createTRPCRouter, protectedProcedure } from '@/server/api/trpc';
import { z } from 'zod';

export const pageRouter = createTRPCRouter({
  create: protectedProcedure.input(z.object({
    title: z.string(),
    path: z.string(),
  })).mutation(({ctx, input}) => {
    return ctx.prisma.page.create({
      data: {
        title: input.title,
        path: input.path,
      }
    })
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
        widgets: z.optional(
          z.object({
            id: z.string()
          })
        ),
        action: z.enum(['ADD', 'DEL'])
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
          ...widgetUpdate
        }
      });
    })
});
