// pages/api/notificationCron.ts
import { prisma } from '@/server/db';
import createNotification from '@/utils/notifications/createNotifications';
import type { NextApiRequest, NextApiResponse } from 'next';
import { startOfDay, addDays, isFuture } from 'date-fns';
import type { Contest, ContestToLanguage } from '@prisma/client';

async function sendNotification(
  notificationCodes: string[],
  contest: Contest & { contestInfo: ContestToLanguage[] },
  sendingDate: Date | null
) {
  console.log(`Sending notification for contest ${contest.id}`);
  if (!sendingDate || sendingDate === null) return;
  const objectId = contest.id;

  const existingNotification = await prisma.notificationUser.findFirst({
    where: {
      contestId: objectId,
      notification: {
        code: {
          in: notificationCodes
        }
      },
      sendingDate: sendingDate
    }
  });

  if (!existingNotification) {
    await prisma.$transaction(async (tx) => {
      await tx.notificationUser.deleteMany({
        where: {
          contestId: objectId,
          notification: {
            code: {
              in: notificationCodes
            }
          },
          sent: false
        }
      });
      await createNotification({
        tx: tx,
        notificationCodes: notificationCodes,
        objectId: objectId,
        sendingDate: sendingDate,
        contest: contest,
        objectType: 'contest'
      });
    });
  } else {
    const usersWithoutNotification = await prisma.user.findMany({
      where: {
        AND: [
          { confirmed: true, isBlocked: false, anonymous: false },
          {
            notifications: {
              none: {
                AND: [{ contestId: objectId }, { notification: { code: { in: notificationCodes } } }]
              }
            }
          }
        ]
      },
      include: {
        details: true
      }
    });

    if (usersWithoutNotification.length > 0) {
      await prisma.$transaction(async (tx) => {
        await createNotification({
          tx: tx,
          notificationCodes: notificationCodes,
          objectId: objectId,
          users: usersWithoutNotification,
          sendingDate: sendingDate,
          contest: contest,
          objectType: 'contest'
        });
      });
    }
  }
}

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  try {
    const today = startOfDay(new Date());

    const contests = await prisma.contest.findMany({
      where: {
        active: true,
        OR: [
          {
            startDate: {
              gte: today
            }
          },
          {
            voteDate: {
              gte: today
            }
          },
          {
            deliberationDate: {
              gte: today
            }
          },
          {
            endDate: {
              gte: today
            }
          }
        ]
      },
      include: {
        contestInfo: true
      }
    });

    const advanceNoticeSetting = await prisma.notification.findFirst({
      where: { code: 'AdvanceNoticeAtTheEndOfTheContest' }
    });

    for (const contest of contests) {
      const startDate = startOfDay(new Date(contest.startDate));
      const endDate = startOfDay(new Date(contest.endDate));
      const midDate = startOfDay(new Date(startDate.getTime() + (endDate.getTime() - startDate.getTime()) / 2));
      const twoDaysBeforeEnd = addDays(endDate, -(advanceNoticeSetting?.timeDifference ?? 2));

      if (isFuture(new Date(contest.startDate))) {
        await sendNotification(['ContestInit'], contest, contest.startDate);
      }
      if (contest.voteDate && isFuture(new Date(contest.voteDate))) {
        await sendNotification(['InitVotingContest'], contest, contest.voteDate);
      }
      if (contest.deliberationDate && isFuture(new Date(contest.deliberationDate))) {
        await sendNotification(['InitDeliberationInContest'], contest, contest.deliberationDate);
      }
      if (isFuture(new Date(contest.endDate))) {
        await sendNotification(['DateEndContest'], contest, contest.endDate);
      }
      if (isFuture(new Date(midDate))) {
        await sendNotification(['HalfOfTheParticipationPhaseContest'], contest, midDate);
      }
      if (isFuture(new Date(twoDaysBeforeEnd))) {
        await sendNotification(['AdvanceNoticeAtTheEndOfTheContest'], contest, twoDaysBeforeEnd);
      }
    }
    res.status(200).json({ message: `Notifications sent successfully` });
  } catch (error) {
    console.error('Error sending notifications', error);
    res.status(500).json({ error: 'Error processing your request' });
  }
}
