import { type NextApiRequest, type NextApiResponse } from 'next';
import { prisma } from '@/server/db';
import createNotification from '@/utils/notifications/createNotifications';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
    // Obtén la lista de usuarios
    const users = await prisma.user.findMany();

    await prisma.$transaction(async (tx) => {
         await createNotification({
            tx: tx,
            usersID: users.map((u)=> u.id),
            notificationCodes: ['FeaturedIdea'],
            objectId: 'clr6ku8dv0005id08l6u6zvk0',
            objectType: 'idea',
          });
    })
    res.status(200).json({ success: true, message: 'Notificaiones enviadas' });
}
