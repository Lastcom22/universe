import type {
  User,
  Prisma,
  HistoricVoted,
  Comment,
  UserToKarma,
  Idea,
  Notification,
  UserDetails,
  NotificationToLanguage,
  Karma
} from '@prisma/client';
import { replace } from '@/utils/replace';
import { env } from '@/env.mjs';
import NameUser from '../formatUserName/nameFormat';
import { type EdgeConfig } from '@/types/edge_config';

type communitySummary = {
  comments: number;
  voted: number;
  ideas: number;
  evaluations: number;
};

type ExpertUser = {
  userId: string;
  commentsCategory: number;
  votedCategory: number;
  ideasCategory: number;

  commentsContest: number;
  votedContest: number;
  ideasContest: number;
};

type UserProps = User & {
  HistoricVoted?: HistoricVoted[];
  Comment?: Comment[];
  karmaHistoric?: (UserToKarma & { karma: Karma })[];
  ideas?: (Idea & { HistoricVoted: HistoricVoted[]; comments: Comment[] })[];
  details?: UserDetails | null;
};

const langDefault = env.NEXT_PUBLIC_CONFIG_DEFAULT_INTERFACE_LANGUAGE;

const replaceNotificationInfo = ({
  ideaToUser,
  commentToUser,
  votedToUser,
  karmaToUser,
  nameServer,
  communitySummary,
  ExpertUser,
  defaultEmailText,
  defaultLink,
  defaultSubject,
  defaultText,
  commentsReceived,
  votesReceived,
  languageAbbr,
  userName
}: {
  communitySummary?: communitySummary;
  ExpertUser?: ExpertUser;
  commentsReceived: number;
  votesReceived: number;
  ideaToUser: number;
  karmaToUser: number;
  commentToUser: number;
  languageAbbr: string;
  votedToUser: number;
  defaultText: string;
  defaultEmailText: string;
  defaultSubject: string;
  defaultLink: string;
  nameServer: string;
  userName: string;
}) => {
  const lastMonthDate = new Date();
  lastMonthDate.setMonth(lastMonthDate.getMonth() - 1);

  const lastMonth = lastMonthDate.toLocaleString(languageAbbr.toLowerCase(), { month: 'long' });

  return [defaultText ?? '', defaultEmailText ?? '', defaultSubject ?? '', defaultLink ?? ''].map((text) =>
    replace(text, [
      { initial: '%ideas', final: `<b>${communitySummary?.ideas ?? 0}</b>` },
      { initial: '%votes', final: `<b>${communitySummary?.voted ?? 0}</b>` },
      { initial: '%comments', final: `<b>${communitySummary?.comments ?? 0}</b>` },
      { initial: '%evaluations', final: `<b>${communitySummary?.evaluations ?? 0}</b>` },
      { initial: '%ideaToUser', final: `<b>${ideaToUser}</b>` },
      { initial: '%server', final: nameServer },
      { initial: '%user', final: userName },
      { initial: '%month', final: lastMonth },
      { initial: '%karmaToUser', final: `<b>${karmaToUser}</b>` },
      { initial: '%commentToUser', final: `<b>${commentToUser}</b>` },
      { initial: '%votedToUser', final: `<b>${votedToUser}</b>` },
      { initial: '%voteReceived', final: `<b>${votesReceived}</b>` },
      { initial: '%commentReceived', final: `<b>${commentsReceived}</b>` },

      { initial: '%expertCategoryIdeas', final: `<b>${ExpertUser?.ideasCategory ?? 0}</b>` },
      { initial: '%expertCategoryComments', final: `<b>${ExpertUser?.commentsCategory ?? 0}</b>` },
      { initial: '%expertCategoryvotes', final: `<b>${ExpertUser?.votedCategory ?? 0}</b>` },
      { initial: '%expertContestIdeas', final: `<b>${ExpertUser?.ideasContest ?? 0}</b>` },
      { initial: '%expertContestComments', final: `<b>${ExpertUser?.commentsContest ?? 0}</b>` },
      { initial: '%expertContestvotes', final: `<b>${ExpertUser?.votedContest ?? 0}</b>` }
    ])
  );
};

export const sendNotificationsMonth = async ({
  communitySummary,
  ExpertUsers,
  users,
  settings,
  notificationActivity,
  notificationWithoutActivity,
  isExpert,
  notificationExpert,
  tx,
  sendDate
}: {
  communitySummary?: communitySummary;
  ExpertUsers?: ExpertUser[];
  isExpert?: boolean;
  users: UserProps[];
  settings: EdgeConfig;
  notificationWithoutActivity?: (Notification & { info: NotificationToLanguage[] }) | null;
  notificationActivity?: (Notification & { info: NotificationToLanguage[] }) | null;
  notificationExpert?: (Notification & { info: NotificationToLanguage[] }) | null;
  tx: Prisma.TransactionClient;
  sendDate: Date;
}) => {
  if (!notificationWithoutActivity && !notificationActivity && !notificationExpert) {
    return;
  }
  const languages = await tx.language.findMany({ where: { active: true } });
  const languagesMap = new Map(languages.map((lang) => [lang.abbreviation, lang.id]));

  const notificationsData = [];

  console.log(users);

  for (const user of users) {
    if (!user) continue;

    const notification = isExpert
      ? notificationExpert
      : user.ideas?.length === 0 && user.Comment?.length === 0 && user.HistoricVoted?.length === 0
      ? notificationWithoutActivity
      : notificationActivity;

    if (!notification) continue;


    const ExpertUser = isExpert ? ExpertUsers?.find((d)=> d.userId === user.id): undefined;

    if (ExpertUser && isExpert) {
      const { userId, ...numericValues } = ExpertUser;
      const isAllZero = Object.values(numericValues).every(value => value === 0);
      console.log(userId)
      if (isAllZero) continue; 
    }


    const languageAbbr = user.details?.language.toUpperCase() ?? langDefault;
    const languageId = languagesMap.get(languageAbbr);
    const notInfo = notification?.info.find((x) => x.languageId === languageId) ?? notification?.info[0];

    const [text, textEmail, subject, link] = replaceNotificationInfo({
      commentToUser: user.Comment?.length ?? 0,
      communitySummary: communitySummary,
      ideaToUser: user.ideas?.length ?? 0,
      karmaToUser: user.karmaHistoric?.reduce((acc, elem) => acc + elem.karma.value, 0) ?? 0,
      nameServer: process.env.NEXTAUTH_URL ?? '',
      votedToUser: user.HistoricVoted?.length ?? 0,
      votesReceived: user.ideas?.reduce((acc, elem) => acc + elem.HistoricVoted.length, 0) ?? 0,
      commentsReceived: user.ideas?.reduce((acc, elem) => acc + elem.comments.length, 0) ?? 0,
      userName: NameUser(user, settings, true) ?? '',
      ExpertUser: ExpertUser,
      languageAbbr: languageAbbr,

      defaultText: notInfo?.defaultText ?? '',
      defaultEmailText: notInfo?.defaultEmailText ?? '',
      defaultSubject: notInfo?.defaultSubject ?? '',
      defaultLink: notInfo?.defaultLink ?? ''
    });

    const notificationData = {
      emailSubject: subject ?? '',
      link: link ?? '',
      emailText: textEmail ?? '',
      text: text ?? '',
      notificationId: notification.id,
      userId: user.id,
      seen: false,
      sent: false,
      sendingDate: sendDate
    };

    notificationsData.push(notificationData);
  }

  await tx.notificationUser.createMany({
    data: notificationsData,
    skipDuplicates: true
  });
};