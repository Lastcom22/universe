/* eslint-disable @typescript-eslint/no-unsafe-call */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable @typescript-eslint/no-non-null-assertion */
import { type NotificationToLanguage, type NotificationCode, type Prisma, type User, type Notification } from '@prisma/client';
import { replace } from '@/utils/replace';

export type FilterUsers = {
  email?: { in: string[] };
  categories?: { none: Record<string, never> };
  OR?: [
    { ideas?: { some?: { id?: string; ideaToContest?: { some?: { contestId?: string } } }; roomId?: string } },
    { createdByIdea?: { some?: { id?: string; ideaToContest?: { some?: { contestId?: string } } }; roomId?: string } }
  ];
};

const objectTypeMap: { [key: string]: { fieldId: string; entity: string; field: string } } = {
  idea: { fieldId: 'ideaId', entity: 'ideaToLanguage', field: 'title' },
  room: { fieldId: 'roomId', entity: 'roomToLanguage', field: 'name' },
  contest: { fieldId: 'contestId', entity: 'contestToLanguage', field: 'title' }
};

type NotificationWithUserAndInfo = Notification & {
  info: NotificationToLanguage[];
  users: User[];
};

const replaceNotificationInfo = ({
  objectId,
  objectName,
  defaultText,
  defaultEmailText,
  defaultSubject,
  defaultLink
}: {
  objectId?: string;
  objectName?: string;
  defaultText: string;
  defaultEmailText: string;
  defaultSubject: string;
  defaultLink: string;
}) => {
  return [defaultText ?? '', defaultEmailText ?? '', defaultSubject ?? '', defaultLink ?? ''].map((text) =>
    replace(text, [
      { initial: '%id', final: objectId },
      { initial: '%title', final: objectName }
    ])
  );
};

export const getUserQuery = ({ notification, objectId }: { notification: NotificationWithUserAndInfo; objectId?: string }) => {
  return replace(JSON.stringify(notification?.userQuery), [
    { initial: '%id', final: objectId },
    {
      initial: '"%emails"',
      final: notification?.users
        .map((u) => {
          return `"${u.email ?? ''}"`;
        })
        .join(',')
    }
  ]);
};

const createNotificationSending = async ({
  tx,
  notification,
  objectId,
  objectType,
  sendDate
}: {
  tx: Prisma.TransactionClient;
  notification: NotificationWithUserAndInfo;
  objectId?: string;
  objectType?: string;
  sendDate: Date;
}) => {
  const userQuery = getUserQuery({ notification, objectId });

  const users = await tx.user.findMany({
    where: JSON.parse(userQuery.length > 0 ? userQuery : '{}') as unknown as FilterUsers,
    include: { details: true }
  });

  const objectTypeToLanguage = objectType ? objectTypeMap[objectType] : null;

  if (!notification || users.length === 0) {
    return;
  }

  const data = await Promise.all(
    users.map(async (us) => {
      const languageAbbr = us.details?.language.toUpperCase() ?? 'EN';

      const languageId = (await tx.language.findUnique({ where: { abbreviation: languageAbbr } }))?.id;
      const notInfo = notification?.info.find((x) => x.languageId === languageId) ?? notification?.info[0];
      if (!objectTypeToLanguage) {
        return {
          emailSubject: notInfo?.defaultSubject ?? '',
          link: notInfo?.defaultLink ?? '',
          emailText: notInfo?.defaultEmailText ?? '',
          text: notInfo?.defaultText ?? '',
          notificationId: notification.id,
          userId: us.id,
          seen: false,
          sent: false,
          sendingDate: sendDate
        };
      }

      const object = await (
        tx as unknown as { [key: string]: { findFirst: ({ where }: { where: unknown }) => Promise<{ [key: string]: unknown }> } }
      )[objectTypeToLanguage.entity]!.findFirst({
        where: {
          [objectTypeToLanguage.fieldId]: objectId,
          languageId: languageId
        }
      });

      const [text, textEmail, subject, link] = replaceNotificationInfo({
        objectId,
        objectName: object[objectTypeToLanguage.field]! as string,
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

const createNotification = async ({
  tx,
  notificationCodes,
  objectId,
  objectType,
  sendingDate,
  idNotification
}: {
  tx: Prisma.TransactionClient;
  notificationCodes?: NotificationCode[];
  objectId?: string;
  objectType?: string;
  sendingDate?: Date;
  idNotification?: string;
}) => {
  const sendDateDefault = new Date();
  sendDateDefault.setMinutes(sendDateDefault.getMinutes() - 10);

  if (idNotification) {
    const notification = await tx.notification.findFirst({
      where: { id: idNotification },
      include: { users: true, info: true }
    });

    if (!notification) {
      return;
    }
    return await createNotificationSending({
      tx: tx,
      notification: notification,
      objectId: objectId,
      objectType: objectType,
      sendDate: sendingDate ?? sendDateDefault
    });
  }
  if (!notificationCodes || notificationCodes.length === 0) {
    return;
  }
  const returnValue = notificationCodes.map(async (code) => {
    const notification = await tx.notification.findFirst({
      where: { code: code, oneTimeNotification: false },
      include: { users: true, info: true }
    });
    if (!notification) {
      return;
    }
    await createNotificationSending({
      tx: tx,
      notification: notification,
      objectId: objectId,
      objectType: objectType,
      sendDate: sendingDate ?? sendDateDefault
    });
  });
  return Promise.all(returnValue);
};

export default createNotification;
