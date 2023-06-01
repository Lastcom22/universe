import { type NextApiRequest, type NextApiResponse } from 'next';
import { prisma } from '@/server/db';
import { doSendEmail } from './sendMail';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  const now = new Date();

  const notifications = await prisma.notificationUser.findMany({
    where: { AND: [{ sent: false }, { sendingDate: { lte: now } }] },
    include: { user: true }
  });

  console.log({ notifications });
  const ids = notifications.map((x) => x.id);
  console.log({ ids });

  notifications.map((not) => {
    doSendEmail({ subject: not.emailSubject, text: not.emailText, users: [not.user.email ?? ''] }).catch((err)=>console.log(err));
  });

  prisma.notificationUser
    .updateMany({
      data: {
        sent: true,
        sentAt: now
      },
      where: { id: { in: notifications.map((x) => x.id) } }
    })
    .then((val) => console.log({ val }))
    .catch((err)=>console.log(err));
  res.status(200).send(`Sent ${notifications.length} notifications`);
}
