import type { NextApiRequest, NextApiResponse } from 'next';
import { prisma } from '@/server/db';
import CreateNotificationMonth from '@/utils/notifications/createNotificarionsMonthUsersAndExpertWleeky';
import { get } from '@vercel/edge-config';
import { env } from '@/env.mjs';
import { type EdgeConfig } from '@/types/edge_config';
import { startOfDay, endOfDay } from 'date-fns';

function getPeriod() {
  const currentDate = new Date();
  const startOfPeriod = startOfDay(currentDate);
  const endOfPeriod = endOfDay(currentDate);

  return { startOfPeriod, endOfPeriod };
}

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  try {
    const users = await prisma.user.findMany({
      where: {
        confirmed: true,
        anonymous: false,
        isBlocked: false
      }
    });
    const config = (await get(env.NEXT_PUBLIC_CONFIG_CLIENT)) as EdgeConfig;
    const frequency = config.settings.frequency_notification_with_activity as 'weekly' | 'monthly';

    const { startOfPeriod, endOfPeriod } = getPeriod();

    const existingNotification = await prisma.notificationUser.findFirst({
      where: {
        notification: {
          code: 'NotificationMonth'
        },
        createdAt: {
          gte: startOfPeriod,
          lt: endOfPeriod
        }
      }
    });

    if (existingNotification) {
      return res.status(200).json({ success: true, message: 'Ya fueron enviadas' });
    }

    await prisma.$transaction(async (tx) => {
      await Promise.all(
        users.map(async (user) => {
          await CreateNotificationMonth({
            tx: tx,
            codeNotification: 'NotificationMonth',
            usersId: user.id,
            frequency
          });
        })
      );
    });

    res.status(200).json({ success: true, message: 'Notificaciones enviadas' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Error interno del servidor' });
  }
}
