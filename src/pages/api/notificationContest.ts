// pages/api/notificationCron.ts
import { prisma } from '@/server/db';
import createNotification from '@/utils/notifications/createNotifications';
import type { NextApiRequest, NextApiResponse } from 'next';
import { startOfDay, addDays } from 'date-fns';

async function sendNotification(notificationCodes: string[], objectId: string, sendingDate: Date | null) {
  console.log(`Sending notification for contest ${objectId}`);
  if (!sendingDate || sendingDate === null) return;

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
      }
    });

    if (usersWithoutNotification.length > 0) {
      const usersID = usersWithoutNotification.map((u) => u.id);
      await prisma.$transaction(async (tx) => {
        await createNotification({
          tx: tx,
          notificationCodes: notificationCodes,
          objectId: objectId,
          usersID,
          sendingDate: sendingDate,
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

      await sendNotification(['ContestInit'], contest.id, contest.startDate);

      await sendNotification(['InitVotingContest'], contest.id, contest.voteDate);

      await sendNotification(['InitDeliberationInContest'], contest.id, contest.deliberationDate);

      await sendNotification(['DateEndContest'], contest.id, contest.endDate);

      await sendNotification(['HalfOfTheParticipationPhaseContest'], contest.id, midDate);

      await sendNotification(['AdvanceNoticeAtTheEndOfTheContest'], contest.id, twoDaysBeforeEnd);
    }
    res.status(200).json({ message: `Notifications sent successfully` });
  } catch (error) {
    console.error('Error sending notifications', error);
    res.status(500).json({ error: 'Error processing your request' });
  }
}
