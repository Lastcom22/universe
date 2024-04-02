import { env } from '@/env.mjs';
import type { Idea, IdeaToLanguage, Language, LifeCycle, Prisma, User, UserDetails } from '@prisma/client';
import { replace } from '@/utils/replace';
import {type IdeaLanguageInputInfo } from '@/components/idea/IdeaInfo';
import NameUser from '../formatUserName/nameFormat';

type UserNotificatios = User & {
  details?: UserDetails | null;
};

type IdeaNotification = Idea & {
  ideaInfo: (IdeaToLanguage & { language: Language })[];
  status: LifeCycle
};

type props = {
  codeNotification: string;
  tx: Prisma.TransactionClient;
  idea: IdeaNotification;
  users: UserNotificatios[];
  newIdeaInfo: IdeaLanguageInputInfo[];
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
  defaultSubject,
  defaultText
}: {
  statusName: string;
  userName: string;
  newBody: string;
  oldBody: string;
  defaultText: string;
  titleIdea: string;
  defaultEmailText: string;
  defaultSubject: string;
  defaultLink: string;
}) => {
  return [defaultText ?? '', defaultEmailText ?? '', defaultSubject ?? '', defaultLink ?? ''].map((text) =>
    replace(text, [
      { initial: '%statusName', final: statusName },
      { initial: '%userName', final: userName },
      { initial: '%newBody', final: newBody },
      { initial: '%oldBody', final: oldBody },
      { initial: '%titleIdea', final: titleIdea}
    ])
  );
};

const CreateNotificationRepsol = async ({ tx, newIdeaInfo, codeNotification, idea, users }: props) => {
  const isRepsol = env.NEXT_PUBLIC_CONFIG_CLIENT === 'universe_repsol';
  const sendDate = new Date();

  if (!isRepsol) return;

  const notification = await tx.notification.findFirst({
    where: {
      code: codeNotification,
      active: true
    },
    include: {
      info: true
    }
  });

  if (!notification) return;

  const data = await Promise.all(
    users.map(async (us) => {
      const languageAbbr = us.details?.language.toUpperCase() ?? langDefault;

      const languageId = (await tx.language.findUnique({ where: { abbreviation: languageAbbr } }))?.id;
      const notInfo = notification?.info.find((x) => x.languageId === languageId) ?? notification?.info[0];
      const ideaInfo = idea.ideaInfo.find((x) => x.languageId === languageId) ?? idea.ideaInfo[0];
      const newInfoIdeaLang = newIdeaInfo.find((x) => x.languageId === languageId) ?? newIdeaInfo[0];

      const [text, textEmail, subject, link] = replaceNotificationInfo({
        newBody: newInfoIdeaLang?.info.description ?? '',
        oldBody: ideaInfo?.description ?? '',
        statusName: idea.status.name,
        userName: NameUser(us, true),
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
