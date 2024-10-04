/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable @typescript-eslint/no-non-null-assertion */
import { type NextApiRequest, type NextApiResponse } from 'next';
import { prisma } from '@/server/db';
import { encaseAsync, match } from '@/utils/functional';
import { sendMails } from '@/utils/mailing';
import { getFontFaceStyle } from '@/utils/fontsNotifications/fontsByClients';
import { env } from '@/env.mjs';

async function sendAllNotifications() {
  const now = new Date();
  return prisma.$transaction(async (tx) => {
    const notifications = await tx.notificationUser.findMany({
      where: { AND: [{ sent: false }, { sendingDate: { lte: now } }, { notification: { active: true } }] },
      include: { user: true, notification: { select: { code: true } } },
      take: 50
    });

    const fontFaceStyle = getFontFaceStyle(env.NEXT_PUBLIC_CONFIG_CLIENT);

    const htmlBody = (text: string) =>
      `<!DOCTYPE html><html><head><style>${fontFaceStyle}</style></head><body><div>${text}</div></body></html>`;

    const emails = notifications.map((noty) => {
      if (!noty.user) {
        return noty.externalEmail ? { subject: noty.emailSubject, htmlBody: htmlBody(noty.emailText), bcc: noty.externalEmail } : null;
      }
      if (noty.user.anonymous || noty.user.isBlocked || (!noty.user.confirmed && noty.notification.code !== 'RegistrationConfirmation')) {
        return null;
      }
      return { subject: noty.emailSubject, htmlBody: htmlBody(noty.emailText), bcc: noty.user.email ?? '', to: noty.user.email ?? '' };
    });
    const emailsFiltered = emails.filter((x) => x !== null).map((x) => x!); // !u_u

    console.log(`Sending ${emails.length} emails`);
    const sendEmailPromises = await sendMails(emailsFiltered);

    await Promise.all(sendEmailPromises);
    await tx.notificationUser.updateMany({
      data: {
        sent: true,
        sentAt: now
      },
      where: { id: { in: notifications.map((x) => x.id) } }
    });

    return notifications.length;
  });
}
export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  const notificationsDisabled = env.NOTIFICATIONS_DISABLED === 'true';

  if (notificationsDisabled) {
    return res.status(200).send('Notifications are disabled.');
  }

  const notifications = await encaseAsync(sendAllNotifications)();

  match<number, Error, void, void>({
    ok: (value) => res.status(200).send(`Sent ${value} notifications`),
    err: (error) => res.status(500).send('Failed to send notifications due to an error.')
  })(notifications);
}
