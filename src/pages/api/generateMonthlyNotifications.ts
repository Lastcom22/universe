import type { NextApiRequest, NextApiResponse } from 'next';
import { prisma } from '@/server/db';
import CreateNotificationMonth from '@/utils/notifications/createNotificarionsMonthUsersAndExpertWleeky';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  const users = await prisma.user.findMany();

  await prisma.$transaction(async (tx) => {
    const currentDate = new Date();

    await Promise.all(
      users.map(async (user) => {
        const existingNotification = await prisma.notificationUser.findFirst({
          where: {
            userId: user.id,
            notification: {
              code: 'NotificationMonth'
            },
            createdAt: {
              gte: new Date(currentDate.getFullYear(), currentDate.getMonth(), currentDate.getDate()),
              lt: new Date(currentDate.getFullYear(), currentDate.getMonth(), currentDate.getDate() + 1)
            }
          }
        });
        if (!existingNotification) {
          await CreateNotificationMonth({
            tx: tx,
            codeNotification: 'NotificationMonth',
            usersId: user.id
          });
        }
      })
    );
  });

  res.status(200).json({ success: true, message: 'Notificaciones enviadas' });
}
