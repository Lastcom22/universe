/* eslint-disable @typescript-eslint/no-unsafe-assignment */
import { createTRPCRouter, protectedProcedureAdmin } from '@/server/api/trpc';
import createNotification from '@/utils/notifications/createNotifications';
import { z } from 'zod';

export const notificationRouter = createTRPCRouter({
  getAll: protectedProcedureAdmin.query(({ ctx }) => {
    return ctx.prisma.notification.findMany();
  }),
  get: protectedProcedureAdmin
    .input(
      z.object({
        code: z.string()
      })
    )
    .query(({ ctx, input }) => {
      if (!input.code) return;
      return ctx.prisma.notification.findFirst({
        where: { code: input.code },
        include: { info: true }
      });
    }),
  getById: protectedProcedureAdmin
    .input(
      z.object({
        id: z.string()
      })
    )
    .query(({ ctx, input }) => {
      if (!input.id) return;
      return ctx.prisma.notification.findUniqueOrThrow({ where: { id: input.id }, include: { info: true, excluded_categories: true } });
    }),

  update: protectedProcedureAdmin
    .input(
      z.object({
        id: z.string(),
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
        emailsToExternal: z.string().optional(),
        listToDeleteCategories: z.array(z.string()),
        listToAddCategories: z.array(z.string()),
        timeDifference: z.number(),
        code: z.string(),
        active: z.boolean()
      })
    )
    .mutation(({ ctx, input }) => {
      const { languagesInfo, listToAddCategories, listToDeleteCategories, id, emailsToExternal, ...data } = input;
      return ctx.prisma.$transaction(async (tx) => {
        await tx.notificationToLanguage.deleteMany({ where: { notificationId: id } });
        await tx.notification.update({
          data: {
            externalEmails: emailsToExternal,
            excluded_categories: {
              connect: listToAddCategories.map((c) => ({ id: c })),
              disconnect: listToDeleteCategories.map((c) => ({ id: c }))
            },
            info: {
              createMany: {
                data: languagesInfo.map((lang) => {
                  return {
                    languageId: lang.languageId,
                    defaultText: lang.info.defaultText ?? '',
                    defaultEmailText: lang.info.defaultEmailText ?? '',
                    defaultSubject: lang.info.defaultSubject ?? '',
                    defaultLink: lang.info.defaultLink ?? ''
                  };
                })
              }
            },
            ...data
          },
          where: {
            id: id
          }
        });
      });
    }),

    sendCommunications: protectedProcedureAdmin.mutation(async({ctx})=> {
      await ctx.prisma.$transaction(async (tx) => {
        await createNotification({
          tx: tx,
          notificationCodes: ['CommunicationsToAllUsers'],
        });
      })
    }),

  delete: protectedProcedureAdmin
    .input(
      z.object({
        id: z.string()
      })
    )
    .mutation(({ ctx, input }) => {
      return ctx.prisma.notification.delete({ where: { id: input.id } });
    })
});
