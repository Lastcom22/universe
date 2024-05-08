import { env } from '@/env.mjs';
import postmark, { Models } from 'postmark';

export async function sendMail({ to, bcc, from, subject, htmlBody, cc, replyTo, textBody }: { to: string, from?: string, bcc?: string, subject: string, replyTo?: string, cc?: string, htmlBody?: string, textBody?: string }) {
  const client = new postmark.ServerClient(env.POSTMARK_API_KEY);

  const msg = new Models.Message(
    from ?? env.EMAIL_FROM,
    subject,
    htmlBody,
    textBody,
    to,
    cc,
    bcc,
    replyTo,
  )

  return client.sendEmail(msg);
}



export async function sendMails(emails: { to?: string, from?: string, bcc?: string, subject: string, replyTo?: string, cc?: string, htmlBody?: string, textBody?: string }[]) {
  const client = new postmark.ServerClient(env.POSTMARK_API_KEY);

  const msgs = emails.map(em => new Models.Message(
    em.from ?? env.EMAIL_FROM,
    em.subject,
    em.htmlBody,
    em.textBody,
    em.to,
    em.cc,
    em.bcc,
    em.replyTo,
  ))

  return client.sendEmailBatch(msgs);
}
