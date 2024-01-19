import { z } from 'zod';
import { createTRPCRouter, protectedProcedure } from '@/server/api/trpc';
import { StatusItemReport, TypeItemReport } from '@prisma/client';

export const abuseReportRouter = createTRPCRouter({
  getAll: protectedProcedure.query(({ ctx }) => {
    return ctx.prisma.abuseReport.findMany({
      where: {
        active: true
      },
      include: {
        ManagedBy: true,
        Comment: true,
        idea: {
          include: {
            ideaInfo: {
              include: {
                language: true
              }
            }
          }
        },
        User: true,
        Complaints: true
      }
    });
  }),

  create: protectedProcedure
    .input(
      z.object({
        type: z.enum([TypeItemReport.COMMENT, TypeItemReport.IDEA, TypeItemReport.USER]),
        objectId: z.string(),
        idAbuseReportType: z.string(),
        reason: z.string()
      })
    )
    .mutation(async ({ ctx, input }) => {
      const objectIdField = {
        [TypeItemReport.IDEA]: 'ideaId',
        [TypeItemReport.USER]: 'userId',
        [TypeItemReport.COMMENT]: 'commentId'
      }[input.type];

      if (!objectIdField) {
        throw new Error('Tipo de informe no válido');
      }

      const oldAbuseReport = await ctx.prisma.abuseReport.findFirst({
        where: {
          [objectIdField]: input.objectId,
          Managed: false
        }
      });

      if (oldAbuseReport) {
        return ctx.prisma.complaints.create({
          data: {
            reason: input.reason,
            abuseReportId: oldAbuseReport.id,
            abuseReportTypeId: input.idAbuseReportType,
            userReportId: ctx.session.user.id
          }
        });
      } else {
        return ctx.prisma.abuseReport.create({
          data: {
            type: input.type,
            [objectIdField]: input.objectId,
            Complaints: {
              create: {
                reason: input.reason,
                abuseReportTypeId: input.idAbuseReportType,
                userReportId: ctx.session.user.id
              }
            }
          }
        });
      }
    }),
  manager: protectedProcedure
    .input(z.object({ id: z.string(), status: z.enum([StatusItemReport.DELETE, StatusItemReport.IGNORED]) }))
    .mutation(async ({ ctx, input }) => {
      return ctx.prisma.abuseReport.update({
        where: {
          id: input.id
        },
        data: {
          ManagedId: ctx.session.user.id,
          Managed: true,
          status: input.status
        }
      });
    })
});
