import { createTRPCRouter, protectedProcedureAdmin } from '@/server/api/trpc';
import { ExpertFormType } from '@prisma/client';

export const expertFormQuestion = createTRPCRouter({
  expertFormQuestion: protectedProcedureAdmin.query(({ ctx }) => {
    return ctx.prisma.expertFormQuestion.findMany({
      where: {
        form: {
          type: ExpertFormType.VIABILITY
        }
      },
      include: {
        fields: true
      }
    });
  })
});
