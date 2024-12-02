import { z } from 'zod';
import { createTRPCRouter, protectedProcedure, protectedProcedureAdmin } from '@/server/api/trpc';

export const abuseReportTypeRouter = createTRPCRouter({
  getAll: protectedProcedure.query(({ ctx }) => {
    return ctx.prisma.abuseReportType.findMany({
      where: {
        active: true
      },
      include: {
        abuseReportTypeInfo: {
          include: {
            language: true
          }
        }
      }
    });
  }),

  getAbuseReportTypeById: protectedProcedure.input(z.string()).query(({ ctx, input }) => {
    return ctx.prisma.abuseReportType.findFirstOrThrow({
      where: {
        id: input
      },
      include: {
        abuseReportTypeInfo: {
          include: {
            language: true
          }
        }
      }
    });
  }),

  create: protectedProcedureAdmin
    .input(
      z.object({
        typeName: z.string(),
        abuseReportTypeInfo: z.array(
          z.object({
            languageId: z.string(),
            info: z.object({
              title: z.string().optional()
            })
          })
        )
      })
    )
    .mutation(({ ctx, input }) => {
      const info = {
        typeName: input.typeName,
        abuseReportTypeInfo: {
          createMany: {
            data: input.abuseReportTypeInfo.map((i) => {
              return {
                title: i.info.title ?? '',
                languageId: i.languageId
              };
            })
          }
        }
      };

      return ctx.prisma.abuseReportType.create({
        data: info,
        include: {
          abuseReportTypeInfo: true
        }
      });
    }),

  update: protectedProcedureAdmin
    .input(
      z.object({
        id: z.string(),
        typeName: z.string(),
        abuseReportTypeInfo: z.array(
          z.object({
            languageId: z.string(),
            info: z.object({
              title: z.string().optional()
            })
          })
        )
      })
    )
    .mutation(async ({ ctx, input }) => {
      return ctx.prisma.$transaction(async (tx) => {
        await tx.abuseReportTypeToLanguage.deleteMany({ where: { abuseReportTypeId: input.id } });

        await tx.abuseReportType.update({
          where: {
            id: input.id
          },
          data: {
            typeName: input.typeName,
            abuseReportTypeInfo: {
              createMany: {
                data: input.abuseReportTypeInfo.map((i) => {
                  return {
                    title: i.info.title ?? '',
                    languageId: i.languageId
                  };
                })
              }
            }
          }
        });
      });
    }),

  delete: protectedProcedureAdmin.input(z.string()).mutation(({ ctx, input }) => {
    return ctx.prisma.abuseReportType.update({
      where: { id: input },
      data: {
        active: false
      }
    });
  })
});
