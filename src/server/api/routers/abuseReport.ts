import { z } from 'zod';
import { createTRPCRouter, protectedProcedure } from '@/server/api/trpc';
import { TypeItemReport } from '@prisma/client';

export const abuseReportRouter = createTRPCRouter({





    create: protectedProcedure
    .input(
      z.object({
        type: z.enum([TypeItemReport.COMMENT, TypeItemReport.IDEA, TypeItemReport.USER]),
        objectId: z.string(),
        idAbuseReportType: z.string(),
        reason: z.string()
      })
    )
    .mutation(({ ctx, input }) => {
      const objectIdField = {
        [TypeItemReport.IDEA]: 'ideaId',
        [TypeItemReport.USER]: 'userId',
        [TypeItemReport.COMMENT]: 'commentId',
      }[input.type];
  
      if (!objectIdField) {
        throw new Error('Tipo de informe no válido');
      }
  
      return ctx.prisma.abuseReport.create({
        data: {
          type: input.type,
          reason: input.reason,
          abuseReportTypeId: input.idAbuseReportType,
          [objectIdField]: input.objectId,
          userReportId: ctx.session.user.id
        }
      });
    }),
  
});