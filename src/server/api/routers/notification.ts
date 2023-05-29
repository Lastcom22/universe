import { createTRPCRouter, protectedProcedure } from '@/server/api/trpc';
import { z } from 'zod';

export const notificationRouter = createTRPCRouter({
  get: protectedProcedure
    .input(
      z.object({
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
        ]).optional(),
        active: z.boolean().optional()
      })
    )
    .query(({ ctx, input }) => {
      if(!input.code) return
      return ctx.prisma.notification.findFirst({ where: { code: input.code, active: input.active } });
    })
});
