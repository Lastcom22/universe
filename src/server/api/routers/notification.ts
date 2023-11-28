/* eslint-disable @typescript-eslint/no-unsafe-assignment */
import { createTRPCRouter, protectedProcedure } from '@/server/api/trpc';
import { z } from 'zod';

export const notificationRouter = createTRPCRouter({
  getAll: protectedProcedure.query(({ ctx }) => {
    return ctx.prisma.notification.findMany();
  }),
  get: protectedProcedure
    .input(
      z.object({
        code: z
          .array(
            z.enum([
              'AcceptedContributionOnIdea',
              'AddedAsAuthorOnIdea',
              'CreateCommentOnIdeaForSubscriber',
              'CreateFollower',
              'CreateIdeaByFollowed',
              'HalfOfTheParticipationPhaseContest',
              'CreateIdeaInRoom',
              'RelatedIdea',
              'DeleteAbuseReportOnComment',
              'InitVotingContest',
              'DeleteAbuseReportOnIdea',
              'AdvanceNoticeAtTheEndOfTheContest',
              'InitDeliberationInContest',
              'DeleteAbuseReportOnUser',
              'NoticePriorToStartContest',
              'DateEndContest',
              'ContestInit',
              'IdeaDuplicate',
              'ChangeLifeCycleInIdea',
              'CreateIdea',
              'IAbandonedRoom',
              'ReceiveCommentOnIdea',
              'ReceiveContributionOnIdea',
              'ReceiveVoteOnIdea',
              'RoomAccessRequestAdded',
              'RoomAccessRequestRejected',
              'AddedYouToARoom',
              'ExpelledYouFromARoom',
              'RoomMembershipForYouAdded',
              'UpdateIdeaByFollowed',
              'UpdateIdeaForSubscriber',
              'UpdateIdeaForExperts',
              'RegistrationConfirmation',
              'RequestToEnterTheRoom',
              'SimilarIdea',
              'FeaturedIdea',
              'IdeaInContest',
              'expertEvaluationScope',
              'expertChangeEvaluationScope'
            ])
          )
          .optional(),
        active: z.boolean().optional()
      })
    )
    .query(({ ctx, input }) => {
      if (!input.code) return;
      return ctx.prisma.notification.findMany({
        where: { code: { in: input.code }, active: input.active },
        include: { info: true }
      });
    }),
  getById: protectedProcedure
    .input(
      z.object({
        id: z.string()
      })
    )
    .query(({ ctx, input }) => {
      if (!input.id) return;
      return ctx.prisma.notification.findUniqueOrThrow({ where: { id: input.id }, include: { info: true } });
    }),

  update: protectedProcedure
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
        code: z.enum([
          'AcceptedContributionOnIdea',
          'AddedAsAuthorOnIdea',
          'CreateCommentOnIdeaForSubscriber',
          'CreateFollower',
          'CreateIdeaByFollowed',
          'HalfOfTheParticipationPhaseContest',
          'CreateIdeaInRoom',
          'RelatedIdea',
          'DeleteAbuseReportOnComment',
          'InitVotingContest',
          'DeleteAbuseReportOnIdea',
          'AdvanceNoticeAtTheEndOfTheContest',
          'InitDeliberationInContest',
          'DeleteAbuseReportOnUser',
          'NoticePriorToStartContest',
          'DateEndContest',
          'ContestInit',
          'IdeaDuplicate',
          'ChangeLifeCycleInIdea',
          'CreateIdea',
          'IAbandonedRoom',
          'ReceiveCommentOnIdea',
          'ReceiveContributionOnIdea',
          'ReceiveVoteOnIdea',
          'RoomAccessRequestAdded',
          'RoomAccessRequestRejected',
          'AddedYouToARoom',
          'ExpelledYouFromARoom',
          'RoomMembershipForYouAdded',
          'UpdateIdeaByFollowed',
          'UpdateIdeaForSubscriber',
          'UpdateIdeaForExperts',
          'RegistrationConfirmation',
          'RequestToEnterTheRoom',
          'SimilarIdea',
          'FeaturedIdea', 
          'IdeaInContest',
          'expertEvaluationScope',
          'expertChangeEvaluationScope'
        ]),
        active: z.boolean()
      })
    )
    .mutation(({ ctx, input }) => {
      const { languagesInfo, id, ...data } = input;
      return ctx.prisma.$transaction(async (tx) => {
        await tx.notificationToLanguage.deleteMany({ where: { notificationId: id } });
        await tx.notification.update({
          data: {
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

  delete: protectedProcedure
    .input(
      z.object({
        id: z.string()
      })
    )
    .mutation(({ ctx, input }) => {
      return ctx.prisma.notification.delete({ where: { id: input.id } });
    })
});