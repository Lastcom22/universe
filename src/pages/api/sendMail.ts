import { type NextApiRequest, type NextApiResponse } from 'next';
import nodemailer from 'nodemailer';
import { env } from '@/env.mjs';

import { decodeHTMLEntities } from '@/utils/escapeHtmlEntities';

type Body = { users: string[]; text: string; subject: string };

export const doSendEmail = async ({ users, subject, text }: { users: string[]; subject: string; text: string }) => {
  const transporter = nodemailer.createTransport({
    host: env.SMTP_HOST,
    port: Number(env.SMTP_PORT),
    secure: env.SMTP_SECURE === 'true',
    auth: {
      user: env.SMTP_USER,
      pass: env.SMTP_PASSWORD
    }
  });

  const htmlBody = `<!DOCTYPE html><html><head></head><body><div>${text}</div></body></html>`;

  return await transporter.sendMail({
    from: env.EMAIL_FROM,
    bcc: users,
    subject: decodeHTMLEntities(subject),
    html: htmlBody
  });
};
export default function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') {
    res.status(400).send(`Invalid method: ${req.method ?? ''}`);
    return;
  }
  const body: Body = req.body as Body;

  doSendEmail({ users: body.users, subject: body.subject, text: body.text })
    .then(() => {
      res.status(200).send('');
    })
    .catch((err) => {
      console.log(err);
      res.status(500).send('Failed to send email');
    });
}
