/* eslint-disable @typescript-eslint/no-unsafe-call */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable @typescript-eslint/no-non-null-assertion */
import type { NotificationToLanguage, Prisma, User, Notification, UserDetails, Contest, ContestToLanguage } from '@prisma/client';
import { replace } from '@/utils/replace';
import { env } from '@/env.mjs';
import { type EdgeConfig } from '@/types/edge_config';
import { get } from '@vercel/edge-config';
import NameUser from '../formatUserName/nameFormat';

export type FilterUsers = {
  email?: { in: string[] };
  categories?: { none: Record<string, never> };
  OR?: [
    { ideas?: { some?: { id?: string; ideaToContest?: { some?: { contestId?: string } } }; roomId?: string } },
    { createdByIdea?: { some?: { id?: string; ideaToContest?: { some?: { contestId?: string } } }; roomId?: string } }
  ];
};

type UserNotificatios = User & {
  details?: UserDetails | null;
};

interface ObjectType {
  fieldId: string;
  entity: string;
  field: string;
}

const objectTypeMap: { [key: string]: ObjectType } = {
  idea: { fieldId: 'id', entity: 'Idea', field: 'title' },
  room: { fieldId: 'roomId', entity: 'roomToLanguage', field: 'name' },
  contest: { fieldId: 'contestId', entity: 'contestToLanguage', field: 'title' },
  category: { fieldId: 'id', entity: 'Category', field: 'name' },
  lifeCycle: { fieldId: 'id', entity: 'LifeCycle', field: 'name' }
};

type NotificationWithUserAndInfo = Notification & {
  info: NotificationToLanguage[];
};

const langDefault = env.NEXT_PUBLIC_CONFIG_DEFAULT_INTERFACE_LANGUAGE;

const replaceNotificationInfo = ({
  objectId,
  objectName,
  secondObjectName,
  secondObjectId,
  comment,
  token,
  icon,
  defaultText,
  nameServer,
  contestImg,
  defaultEmailText,
  defaultSubject,
  userName,
  defaultLink
}: {
  objectId?: string;
  objectName?: string;
  userName?: string;
  defaultText: string;
  comment?: string;
  token?: string;
  icon?: string;
  contestImg?: string;
  secondObjectName?: string;
  nameServer?: string;
  secondObjectId?: string;
  defaultEmailText: string;
  defaultSubject: string;
  defaultLink: string;
}) => {
  return [defaultText ?? '', defaultEmailText ?? '', defaultSubject ?? '', defaultLink ?? ''].map((text) =>
    replace(text, [
      { initial: '%secondid', final: secondObjectId },
      { initial: '%contestImg', final: contestImg },
      { initial: '%id', final: objectId },
      { initial: '%title', final: objectName },
      { initial: '%user', final: userName },
      { initial: '%secondTitle', final: secondObjectName },
      { initial: '%server', final: nameServer },
      { initial: '%comment', final: comment },
      { initial: '%token', final: token },
      { initial: '%icon', final: icon }
    ])
  );
};

const createNotificationSending = async ({
  tx,
  notification,
  objectId,
  objectType,
  comment,
  token,
  contest,
  icon,
  contestImg,
  secondObjectId,
  secondObjectType,
  sendDate,
  users,
  ofUser
}: {
  tx: Prisma.TransactionClient;
  notification: NotificationWithUserAndInfo;
  objectId?: string;
  contest?: Contest & { contestInfo: ContestToLanguage[] };
  secondObjectId?: string;
  secondObjectType?: string;
  comment?: string;
  token?: string;
  contestImg?: string;
  icon?: string;
  objectType?: string;
  sendDate: Date;
  users: UserNotificatios[];
  ofUser?: UserNotificatios | null;
}) => {
  const objectTypeToLanguage = objectType ? objectTypeMap[objectType] : null;

  const secondObjectTypeToLanguage = secondObjectType ? objectTypeMap[secondObjectType] : null;

  if (!notification || users.length === 0) {
    return;
  }
  const settings = (await get(env.NEXT_PUBLIC_CONFIG_CLIENT)) as EdgeConfig;
  const languages = await tx.language.findMany();
  const languagesMap = new Map(languages.map((lang) => [lang.abbreviation, lang.id]));

  const data = await Promise.all(
    users.map(async (us) => {
      const languageAbbr = us.details?.language?.toUpperCase() ?? langDefault;
      const languageId = languagesMap.get(languageAbbr);
      const contestInfo = contest?.contestInfo.find((c) => c.languageId === languageId) ?? contest?.contestInfo[0];
      const notInfo = notification?.info.find((x) => x.languageId === languageId) ?? notification?.info[0];
      const hostname = process.env.HOSTNAME_URL;
      if (!objectTypeToLanguage) {
        const [text, textEmail, subject, link] = replaceNotificationInfo({
          objectId,
          userName: `<b>${NameUser(ofUser, settings, true) ?? ''}</b>`,
          objectName: `<b>${objectType ?? ''}</b>`,
          nameServer: hostname,
          comment: comment,
          token: token,
          icon: icon,
          contestImg: contestImg,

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
      }

      const DataByLanguage = async (IdObject: string | undefined, objectToLanguage: ObjectType) => {
        const where = {
          [objectToLanguage.fieldId]: IdObject
        };

        if (objectToLanguage.entity !== 'Category' && objectToLanguage.entity !== 'LifeCycle' && objectToLanguage.entity !== 'Idea') {
          where['languageId'] = languageId;
        }

        const object = await (
          tx as unknown as {
            [key: string]: {
              findFirst: ({ where }: { where: unknown }) => Promise<{ [key: string]: unknown }>;
            };
          }
        )[objectToLanguage.entity]!.findFirst({
          where
        });

        if (!object) {
          const objectDefault = await (
            tx as unknown as { [key: string]: { findFirst: ({ where }: { where: unknown }) => Promise<{ [key: string]: unknown }> } }
          )[objectToLanguage.entity]!.findFirst({
            where: {
              [objectToLanguage.fieldId]: IdObject
            }
          });

          return objectDefault;
        }

        return object;
      };

      if (contestInfo && objectType === 'contest') {
        const [text, textEmail, subject, link] = replaceNotificationInfo({
          objectId,
          userName: `<b>${NameUser(ofUser, settings, true) ?? ''}</b>`,
          objectName: `<b>${contestInfo.title ?? ''}</b>`,
          nameServer: hostname,
          comment: comment,
          token: token,
          icon: icon,
          contestImg: contestImg,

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
          contestId: objectId,
          notificationId: notification.id,
          userId: us.id,
          seen: false,
          sent: false,
          sendingDate: sendDate
        };
      }

      if (!secondObjectTypeToLanguage) {
        const result = await DataByLanguage(objectId, objectTypeToLanguage);
        const hostname = process.env.HOSTNAME_URL;
        const [text, textEmail, subject, link] = replaceNotificationInfo({
          objectId,
          userName: `<b>${NameUser(ofUser, settings, true) ?? ''}</b>`,
          objectName: `<b>${(result[objectTypeToLanguage.field]! as string) ?? objectType}</b>`,
          defaultText: notInfo?.defaultText ?? '',
          defaultEmailText: notInfo?.defaultEmailText ?? '',
          nameServer: hostname,
          comment: comment,
          token: token,
          icon: icon,
          contestImg: contestImg,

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
      }
      const result = await DataByLanguage(objectId, objectTypeToLanguage);
      const Resultsecond = await DataByLanguage(secondObjectId, secondObjectTypeToLanguage);

      const [text, textEmail, subject, link] = replaceNotificationInfo({
        objectId,
        secondObjectId,
        userName: `<b>${NameUser(ofUser, settings, true) ?? ''}</b>`,
        objectName: `<b>${(result[objectTypeToLanguage.field]! as string) ?? objectType}</b>`,
        secondObjectName: `<b>${(Resultsecond[secondObjectTypeToLanguage.field]! as string) ?? secondObjectType}</b>`,
        defaultText: notInfo?.defaultText ?? '',
        nameServer: hostname,
        comment: comment,
        token: token,
        icon: icon,
        contestImg: contestImg,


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

  return await tx.notificationUser.createMany({
    data: data
  });
};

const createNotification = async ({
  tx,
  notificationCodes,
  objectId,
  comment,
  token,
  icon,
  secondObjectId,
  secondObjectType,
  objectType,
  sendingDate,
  ofUsers,
  contest,
  users,
  usersID
}: {
  tx: Prisma.TransactionClient;
  notificationCodes?: string[];
  objectId?: string;
  objectType?: string;
  contest?: Contest & { contestInfo: ContestToLanguage[] };
  comment?: string;
  token?: string;
  icon?: string;
  ofUsers?: string;
  secondObjectId?: string;
  secondObjectType?: string;
  sendingDate?: Date;
  usersID?: string[];
  users?: UserNotificatios[];
}) => {
  const sendDateDefault = new Date();
  sendDateDefault.setMinutes(sendDateDefault.getMinutes() - 10);

  const NewUsers = await tx.user.findMany({
    where: {
      id: {
        in: usersID
      }
    },
    include: {
      details: true
    }
  });

  const ofUser = await tx.user.findFirst({
    where: { id: ofUsers },
    include: {
      details: true
    }
  });

  if (!notificationCodes || notificationCodes.length === 0) {
    return;
  }

  const returnValue = notificationCodes.map(async (code) => {
    const notification = await tx.notification.findFirst({
      where: { code: code, oneTimeNotification: false, active: true },
      include: { info: true }
    });

    if (!notification) {
      return;
    }

    if (!usersID) {
      const AllUsers = users
        ? users
        : await tx.user.findMany({
            where: {
              anonymous: false,
              confirmed: true,
              isBlocked: false
            },
            include: {
              details: true
            }
          });

      await createNotificationSending({
        tx: tx,
        notification: notification,
        objectId: objectId,
        secondObjectId: secondObjectId,
        secondObjectType: secondObjectType,
        objectType: objectType,
        users: AllUsers,
        contest: contest,
        comment: comment,
        token: token,
        icon: icon,
        contestImg: contest?.image ?? '',

        ofUser: ofUser,
        sendDate: sendingDate ?? sendDateDefault
      });
    } else {
      await createNotificationSending({
        tx: tx,
        notification: notification,
        objectId: objectId,
        secondObjectId: secondObjectId,
        secondObjectType: secondObjectType,
        objectType: objectType,
        contest: contest,
        comment: comment,
        token: token,
        icon: icon,
        contestImg: contest?.image ?? '',

        users: NewUsers,
        ofUser: ofUser,
        sendDate: sendingDate ?? sendDateDefault
      });
    }
  });
  return Promise.all(returnValue);
};

export default createNotification;
