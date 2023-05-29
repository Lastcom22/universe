import { type NextApiRequest, type NextApiResponse } from 'next';
import nodemailer from 'nodemailer';

type Body = { users: string[]; text: string; subject: string };

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') {
    res.status(400).send(`Invalid method: ${req.method ?? ''}`);
    return;
  }

  const body: Body = req.body as Body;

  const transporter: nodemailer.Transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT),
    secure: process.env.SMTP_SECURE === 'true',
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASSWORD
    }
  });

  await transporter
    .sendMail({
      from: process.env.EMAIL_FROM,
      bcc: body.users,
      subject: 'a',
      text: body.text
    })
    .catch((err) => console.log(err));

  res.status(200).send('');
}
