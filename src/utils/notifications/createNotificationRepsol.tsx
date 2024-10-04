/* eslint-disable @typescript-eslint/no-non-null-assertion */
import { env } from '@/env.mjs';
import type { Category, Idea, LifeCycle, Notification, NotificationToLanguage, Prisma, User, UserDetails } from '@prisma/client';
import { replace } from '@/utils/replace';
import NameUser from '../formatUserName/nameFormat';
import { get } from '@vercel/edge-config';
import { type EdgeConfig } from '@/types/edge_config';

type UserNotificatios = User & {
  details?: UserDetails | null;
};

type IdeaNotification = Idea & {
  status: LifeCycle;
  createdBy?: User;
  category?: Category;
};

type NotificationsExternalProps = {
  idea: IdeaNotification;
  tx: Prisma.TransactionClient;
  notification: Notification & { excluded_categories: Category[]; info: NotificationToLanguage[] };
};

type props = {
  codeNotification: string;
  tx: Prisma.TransactionClient;
  idea: IdeaNotification;
  users?: UserNotificatios[];
  newIdeaInfo?: { title: string; description: string };
};

const langDefault = env.NEXT_PUBLIC_CONFIG_DEFAULT_INTERFACE_LANGUAGE;

const replaceNotificationInfo = ({
  statusName,
  newBody,
  oldBody,
  userName,
  defaultEmailText,
  defaultLink,
  titleIdea,
  userEmail,
  defaultSubject,
  defaultText,
  ideaCategory,
  idIdea,
  ideaDesc
}: {
  statusName?: string;
  userName?: string;
  newBody?: string;
  oldBody?: string;
  defaultText?: string;
  titleIdea?: string;
  idIdea?: string;
  userEmail?: string;
  ideaCategory?: string;
  defaultEmailText?: string;
  defaultSubject?: string;
  defaultLink?: string;
  ideaDesc?: string;
}) => {
  return [defaultText ?? '', defaultEmailText ?? '', defaultSubject ?? '', defaultLink ?? ''].map((text) =>
    replace(text, [
      { initial: '%statusName', final: statusName },
      { initial: '%userName', final: userName },
      { initial: '%newBody', final: newBody },
      { initial: '%oldBody', final: oldBody },
      { initial: '%titleIdea', final: titleIdea },
      { initial: '%ideaId', final: idIdea },
      { initial: '%userEmail', final: userEmail },
      { initial: '%ideaCategory', final: ideaCategory },
      { initial: '%ideaDesc', final: ideaDesc }
    ])
  );
};

const CreateNotificationRepsol = async ({ tx, newIdeaInfo, codeNotification, idea, users }: props) => {
  const isRepsol = env.NEXT_PUBLIC_CONFIG_CLIENT === 'universe_repsol';
  const sendDate = new Date();
  sendDate.setMinutes(sendDate.getMinutes() - 10);

  if (!isRepsol) return;

  const notification = await tx.notification.findFirst({
    where: {
      code: codeNotification,
      active: true
    },
    include: {
      info: true,
      excluded_categories: true
    }
  });

  if (!notification) return;
  if (notification.code === 'NotificationToExternalExperts') {
    await NotificationsExternal({
      idea,
      notification,
      tx
    });
    return;
  }
  if (!users) return;

  const data = await Promise.all(
    users.map(async (us) => {
      const languageAbbr = us.details?.language.toUpperCase() ?? langDefault;
      const settings = (await get(env.NEXT_PUBLIC_CONFIG_CLIENT)) as EdgeConfig;

      const languageId = (await tx.language.findUnique({ where: { abbreviation: languageAbbr } }))?.id;
      const notInfo = notification?.info.find((x) => x.languageId === languageId) ?? notification?.info[0];
      const ideaInfo = { title: idea.title, description: idea.description };
      const newInfoIdeaLang = newIdeaInfo ? newIdeaInfo : undefined;

      const [text, textEmail, subject, link] = replaceNotificationInfo({
        newBody: newInfoIdeaLang?.description ?? '',
        oldBody: ideaInfo?.description ?? '',
        statusName: idea.status.name,
        userName: NameUser(us, settings, true),
        titleIdea: ideaInfo?.title ?? '',

        defaultText: notInfo?.defaultText ?? '',
        defaultEmailText: notInfo?.defaultEmailText ?? '',
        defaultSubject: notInfo?.defaultSubject ?? '',
        defaultLink: notInfo?.defaultLink ?? ''
      });

      return {
        emailSubject: subject ?? '',
        link: link ?? '',
        emailText: textEmail ?? '',
        text: text ?? '',
        notificationId: notification.id,
        userId: us.id,
        seen: false,
        sent: false,
        sendingDate: sendDate
      };
    })
  );

  return tx.notificationUser.createMany({
    data: data
  });
};

export default CreateNotificationRepsol;

const NotificationsExternal = async ({ idea, tx, notification }: NotificationsExternalProps) => {
  if (!notification.externalEmails) return;
  if (notification.excluded_categories.some((c) => c.id === idea.category?.id)) return;

  const sendingDate = new Date();
  sendingDate.setMinutes(sendingDate.getMinutes() - 10);

  const emails = notification.externalEmails.split(',');
  const data = await Promise.all(
    emails.map(async (email) => {
      const languageId = (await tx.language.findUnique({ where: { abbreviation: langDefault } }))?.id;
      const notInfo = notification?.info.find((x) => x.languageId === languageId) ?? notification?.info[0];
      const ideaInfo = { title: idea.title, description: idea.description };

      const [text, textEmail, subject, link] = replaceNotificationInfo({
        titleIdea: ideaInfo?.title ?? '',
        ideaDesc: ideaInfo?.description ?? '',
        idIdea: idea.id ?? '',
        userEmail: idea.createdBy?.email ?? '',
        ideaCategory: idea.category?.name ?? '',

        defaultText: notInfo?.defaultText ?? '',
        defaultEmailText: notInfo?.defaultEmailText ?? '',
        defaultSubject: notInfo?.defaultSubject ?? '',
        defaultLink: notInfo?.defaultLink ?? ''
      });

      return {
        emailSubject: subject ?? '',
        link: link ?? '',
        emailText: textEmail ?? '',
        text: text ?? '',
        notificationId: notification.id,
        seen: false,
        externalEmail: email,
        sent: false,
        sendingDate: sendingDate
      };
    })
  );

  return tx.notificationUser.createMany({
    data: data
  });
};
