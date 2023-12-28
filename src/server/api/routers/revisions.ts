import { z } from 'zod';
import { createTRPCRouter, protectedProcedure } from '@/server/api/trpc';
import { ExpertFormType } from '@prisma/client';
import createIdeaLog from '@/utils/logs/createIdeaLog';

export const revisionRouter = createTRPCRouter({
  getViabilityForm: protectedProcedure.query(({ ctx }) => {
    return ctx.prisma.expertForm.findFirst({
      where: {
        type: ExpertFormType.VIABILITY,
        active: true
      },
      include: {
        questions: {
          include: {
            fields: true
          }
        }
      }
    });
  }),
  getTechForm: protectedProcedure.query(({ ctx }) => {
    return ctx.prisma.expertForm.findFirst({      
      where: {
        type: ExpertFormType.TECH,
        active: true
      },
      include: {
        questions: {
          include: {
            fields: true
          }
        }
      }
    });
  }),
  createQuestion: protectedProcedure
    .input(
      z.object({
        formId: z.string(),
        name: z.string(),
        weight: z.number()
      })
    )
    .mutation(({ ctx, input }) => {
      return ctx.prisma.expertFormQuestion.create({
        data: {
          name: input.name,
          weight: input.weight,
          formId: input.formId
        }
      });
    }),
  createField: protectedProcedure
    .input(
      z.object({
        questionId: z.string(),
        name: z.string(),
        weight: z.number()
      })
    )
    .mutation(({ ctx, input }) => {
      return ctx.prisma.expertFormField.create({
        data: {
          name: input.name,
          weight: input.weight,
          questionId: input.questionId
        }
      });
    }),
  activateForm: protectedProcedure
    .input(z.object({id:z.string(), active: z.boolean().optional()}))
    .mutation(({ ctx, input }) => {
      return ctx.prisma.expertForm.update({
        data: {
          active: input.active ?? true
        },
        where: {
          id: input.id
        }
      })
    }),
  submitReview: protectedProcedure
    .input(z.array(z.object({
      formId: z.string(),
      type: z.string(),
      commentId: z.string(),
      ideaId: z.string(),
      userId: z.string(),
      expertFieldId: z.string()
    })))
    .mutation(async ({ ctx, input }) => {
      if (input.length < 1) return;
    
      const formId = input[0]?.formId;
      const ideaId = input[0]?.ideaId;
      const userIds = input.reduce((acc, inpt) => ({ ...acc, [inpt.userId]: inpt.userId }), {} as { [key: string]: string });
    
      await ctx.prisma.$transaction(async (tx) => {
        const deletionQueries = Object.keys(userIds).map((uid) =>
          ctx.prisma.expertAnswer.deleteMany({
            where: {
              userId: uid,
              formId: formId,
              ideaId: ideaId
            }
          })
        );
    
        const creationQueries = input.map((review) =>
          ctx.prisma.expertAnswer.create({
            data: {
              formId: review.formId,
              type: review.type as ExpertFormType,
              ideaId: review.ideaId,
              commentId: review.commentId,
              userId: review.userId,
              expertFieldId: review.expertFieldId
            }
          })
        );
    
        // Execute deletion and creation queries inside the transaction
        await Promise.all([...deletionQueries, ...creationQueries]);
    
        await createIdeaLog({
          tx: tx,
          oldFields: JSON.stringify(deletionQueries),
          newFields: JSON.stringify(creationQueries),
          ideaId: ideaId ?? '',
          userId: ctx.session.user.id
        });
      });
    }),    
    deleteField: protectedProcedure
    .input(z.string())
    .mutation(({ ctx, input }) => {
      return ctx.prisma.expertFormField.delete({
        where: {
          id: input
        }
      })
    }),
    deleteQuestion: protectedProcedure
    .input(z.string())
    .mutation(({ ctx, input }) => {
      return ctx.prisma.expertFormQuestion.delete({
        where: {
          id: input
        }
      })
    }),
});
