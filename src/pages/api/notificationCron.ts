import { type NextApiRequest, type NextApiResponse } from 'next';
import { prisma } from '@/server/db';
import { doSendEmail } from './sendMail';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  const now = new Date();

  try {
    const notifications = await prisma.notificationUser.findMany({
      where: { AND: [{ sent: false }, { sendingDate: { lte: now } }] },
      include: { user: true }
    });

    const sendEmailPromises = notifications.map(not => {
      if (!not.user) {
        return not.externalEmail ? doSendEmail({ subject: not.emailSubject, text: not.emailText, users: [not.externalEmail] }) : Promise.resolve();
      }
      if (not.user.anonymous || not.user.isBlocked || !not.user.confirmed) {
        return Promise.resolve();
      }
      return doSendEmail({ subject: not.emailSubject, text: not.emailText, users: [not.user.email ?? ''] });
    });

    await Promise.all(sendEmailPromises);

    await prisma.notificationUser.updateMany({
      data: {
        sent: true,
        sentAt: now
      },
      where: { id: { in: notifications.map(x => x.id) } }
    });

    res.status(200).send(`Sent ${notifications.length} notifications`);
  } catch (err) {
    console.error(err);
    res.status(500).send('Failed to send notifications due to an error.');
  }
}