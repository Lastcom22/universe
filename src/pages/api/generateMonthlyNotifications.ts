import type { NextApiRequest, NextApiResponse } from 'next';
import { prisma } from '@/server/db';
import CreateNotificationMonth from '@/utils/notifications/createNotificarionsMonthUsersAndExpertWleeky';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  const users = await prisma.user.findMany();

  await prisma.$transaction(async (tx) => {
    await Promise.all(users.map(async (user) => {
      await CreateNotificationMonth({
        tx: tx,
        codeNotification: 'NotificationMonth',
        usersId: user.id
      });
    }));
  });

  res.status(200).json({ success: true, message: 'Notificaciones enviadas' });
}
