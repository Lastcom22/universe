/* eslint-disable @typescript-eslint/no-unused-vars */
import { env } from '@/env.mjs';
import postmark, { Models } from 'postmark';
import nodemailer from 'nodemailer';
import { decodeHTMLEntities } from './escapeHtmlEntities';

export async function sendMail(email: {
  to: string;
  from?: string;
  bcc?: string;
  subject: string;
  replyTo?: string;
  cc?: string;
  htmlBody?: string;
  textBody?: string;
}) {
  if (env.USE_SMTP === 'true') {
    return sendMailSMTP(email);
  }
  return sendMailPostmark(email);
}

async function sendMailSMTP({
  to,
  bcc,
  from,
  subject,
  htmlBody,
  cc,
  replyTo,
  textBody
}: {
  to: string;
  from?: string;
  bcc?: string;
  subject: string;
  replyTo?: string;
  cc?: string;
  htmlBody?: string;
  textBody?: string;
}) {
  const transporter = nodemailer.createTransport({
    host: env.SMTP_HOST,
    port: Number(env.SMTP_PORT),
    secure: env.SMTP_SECURE === 'true',
    auth: {
      user: env.SMTP_USER,
      pass: env.SMTP_PASSWORD
    }
  });

  return transporter.sendMail({
    from: from ?? env.EMAIL_FROM,
    bcc: bcc,
    subject: decodeHTMLEntities(subject),
    html: htmlBody
  });
}

async function sendMailPostmark({
  to,
  bcc,
  from,
  subject,
  htmlBody,
  cc,
  replyTo,
  textBody
}: {
  to: string;
  from?: string;
  bcc?: string;
  subject: string;
  replyTo?: string;
  cc?: string;
  htmlBody?: string;
  textBody?: string;
}) {
  if (!env.POSTMARK_API_KEY) throw new Error('POSTMARK_API_KEY is not set');
  const client = new postmark.ServerClient(env.POSTMARK_API_KEY);

  const msg = new Models.Message(from ?? env.EMAIL_FROM, subject, htmlBody, textBody, to, cc, bcc, replyTo);

  return client.sendEmail(msg);
}

export async function sendMails(
  emails: {
    to?: string;
    from?: string;
    bcc?: string;
    subject: string;
    replyTo?: string;
    cc?: string;
    htmlBody?: string;
    textBody?: string;
  }[]
) {
  if (env.USE_SMTP === 'true') {
    return sendMailsSMTP(emails);
  }
  return sendMailsPostmark(emails);
}

async function sendMailsSMTP(
  emails: {
    to?: string;
    from?: string;
    bcc?: string;
    subject: string;
    replyTo?: string;
    cc?: string;
    htmlBody?: string;
    textBody?: string;
  }[]
) {
  // SMTP implementation
  const transporter = nodemailer.createTransport({
    host: env.SMTP_HOST,
    port: Number(env.SMTP_PORT),
    secure: env.SMTP_SECURE === 'true',
    auth: {
      user: env.SMTP_USER,
      pass: env.SMTP_PASSWORD
    }
  });

  return Promise.allSettled(
    emails.map((em) => {
      return transporter.sendMail({
        from: em.from ?? env.EMAIL_FROM,
        bcc: em.bcc,
        to: em.to,
        subject: decodeHTMLEntities(em.subject),
        html: em.htmlBody
      });
    })
  );
}

async function sendMailsPostmark(
  emails: {
    to?: string;
    from?: string;
    bcc?: string;
    subject: string;
    replyTo?: string;
    cc?: string;
    htmlBody?: string;
    textBody?: string;
  }[]
) {
  if (!env.POSTMARK_API_KEY) throw new Error('POSTMARK_API_KEY is not set');
  const client = new postmark.ServerClient(env.POSTMARK_API_KEY);

  const msgs = emails.map(
    (em) => new Models.Message(em.from ?? env.EMAIL_FROM, em.subject, em.htmlBody, em.textBody, em.to, em.cc, em.bcc, em.replyTo)
  );

  return client.sendEmailBatch(msgs);
}
