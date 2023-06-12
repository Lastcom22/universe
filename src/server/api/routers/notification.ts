/* eslint-disable @typescript-eslint/no-unsafe-assignment */
import { createTRPCRouter, protectedProcedure } from '@/server/api/trpc';
import { prisma } from '@/server/db';
import createNotification from '@/utils/notifications/createNotifications';
import { z } from 'zod';

const queryOptions = [
  { key: 'related_with_idea', value: `{"OR":[{"ideas": {"some": {"id": "%id"}}}, {"createdByIdea": {"some": {"id": "%id"}}}]}` },
  {
    key: 'related_with_contest',
    value: `{"OR":[{"ideas": {"some": {"ideaToContest": {"some": {"contestId": "%id"}}}}}, {"createdByIdea": {"some": {"ideaToContest": {"some": {"contestId": "%id"}}}}}]}`
  },
  { key: 'related_with_room', value: `{"rooms": {"some": {"id": "%id"}}}` },
  { key: 'select_users', value: `{"email": {"in": ["%emails"]}}` },
  { key: 'all_users', value: `{}` },
  { key: 'is_expert', value: `{"NOT": {"categories": {"none": {}}}}` }
];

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
              'CreateIdeaInRoom',
              'DeleteAbuseReportOnComment',
              'DeleteAbuseReportOnIdea',
              'DeleteAbuseReportOnUser',
              'IAbandonedRoom',
              'ReceiveCommentOnIdea',
              'ReceiveContributionOnIdea',
              'ReceiveVoteOnIdea',
              'RoomAccessRequestAdded',
              'RoomAccessRequestRejected',
              'RoomMembershipForYouAdded',
              'UpdateIdeaByFollowed',
              'UpdateIdeaForSubscriber',
              'UpdateIdeaForExperts'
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
        include: { info: true, users: true }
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
      return ctx.prisma.notification.findUniqueOrThrow({ where: { id: input.id }, include: { info: true, users: true } });
    }),
  create: protectedProcedure
    .input(
      z.object({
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
        oneTimeNotification: z.boolean(),
        sendDate: z.date().optional(),
        name: z.string(),
        code: z.enum([
          'AcceptedContributionOnIdea',
          'AddedAsAuthorOnIdea',
          'CreateCommentOnIdeaForSubscriber',
          'CreateFollower',
          'CreateIdeaByFollowed',
          'CreateIdeaInRoom',
          'DeleteAbuseReportOnComment',
          'DeleteAbuseReportOnIdea',
          'DeleteAbuseReportOnUser',
          'IAbandonedRoom',
          'ReceiveCommentOnIdea',
          'ReceiveContributionOnIdea',
          'ReceiveVoteOnIdea',
          'RoomAccessRequestAdded',
          'RoomAccessRequestRejected',
          'RoomMembershipForYouAdded',
          'UpdateIdeaByFollowed',
          'UpdateIdeaForSubscriber',
          'UpdateIdeaForExperts'
        ]),
        userQuery: z.string(),
        users: z.array(z.string()).optional()
      })
    )
    .mutation(async ({ ctx, input }) => {
      const { userQuery, languagesInfo, users, oneTimeNotification, sendDate, ...data } = input;

      const notificationDb = await prisma.notification.findFirst({ where: { code: data.code, oneTimeNotification: false } });

      if (!oneTimeNotification && notificationDb) {
        // `Non single use notification code ${data.code} already exists`
        return;
      }

      const notification = {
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
        userQuery: JSON.parse(queryOptions.find((x) => x.key === userQuery)?.value ?? '{}'),
        active: true,
        oneTimeNotification: oneTimeNotification,
        ...data
      };

      const notificationWithUsers =
        users && users?.length > 0
          ? {
              users: {
                connect: [
                  ...(users?.map((a) => {
                    return { id: a };
                  }) ?? [])
                ]
              },
              ...notification
            }
          : notification;

      return ctx.prisma.$transaction(async (tx) => {
        const createdNotification = await ctx.prisma.notification.create({
          data: notificationWithUsers
        });
        console.log({oneTimeNotification})
        if (oneTimeNotification) {
          await createNotification({ tx: tx, idNotification: createdNotification.id, sendingDate: sendDate });
        }
        return createdNotification;
      });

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
          'CreateIdeaInRoom',
          'DeleteAbuseReportOnComment',
          'DeleteAbuseReportOnIdea',
          'DeleteAbuseReportOnUser',
          'IAbandonedRoom',
          'ReceiveCommentOnIdea',
          'ReceiveContributionOnIdea',
          'ReceiveVoteOnIdea',
          'RoomAccessRequestAdded',
          'RoomAccessRequestRejected',
          'RoomMembershipForYouAdded',
          'UpdateIdeaByFollowed',
          'UpdateIdeaForSubscriber',
          'UpdateIdeaForExperts'
        ]),
        userQuery: z.string(),
        active: z.boolean()
      })
    )
    .mutation(({ ctx, input }) => {
      const { userQuery, languagesInfo, id, ...data } = input;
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
            userQuery: JSON.parse(userQuery),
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
