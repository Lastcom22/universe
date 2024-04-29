import type { NextApiRequest, NextApiResponse } from 'next';
import { prisma } from '@/server/db';
import CreateNotificationMonth from '@/utils/notifications/createNotificarionsMonthUsersAndExpertWleeky';
import { endOfDay, startOfDay } from 'date-fns';

function getPeriod() {
  const currentDate = new Date();
  const startOfPeriod = startOfDay(currentDate);
  const endOfPeriod = endOfDay(currentDate);

  return { startOfPeriod, endOfPeriod };
}

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  const users = await prisma.user.findMany({
    where: {
      role: {
        name: 'EXPERT'
      }
    }
  });

  await prisma.$transaction(async (tx) => {
    const { startOfPeriod, endOfPeriod } = getPeriod();

    await Promise.all(
      users.map(async (user) => {
        const existingNotification = await prisma.notificationUser.findFirst({
          where: {
            userId: user.id,
            notification: {
              code: 'ExpertWeekly'
            },
            createdAt: {
              gte: startOfPeriod,
              lt: endOfPeriod
            }
          }
        });
        if (!existingNotification) {
          await CreateNotificationMonth({
            tx: tx,
            codeNotification: 'ExpertWeekly',
            usersId: user.id,
            frequency: 'weekly',
            expert: true
          });
        }
      })
    );
  });

  res.status(200).json({ success: true, message: 'Notificaciones enviadas' });
}
