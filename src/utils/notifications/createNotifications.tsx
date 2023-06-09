/* eslint-disable @typescript-eslint/no-unsafe-call */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable @typescript-eslint/no-non-null-assertion */
import { type NotificationCode, type Prisma } from '@prisma/client';

const replace = (text: string, changes: { initial?: string; final?: string }[]) => {
  return changes.reduce((acc, elem) => acc.replaceAll(elem.initial ?? '', elem.final ?? ''), text ?? '');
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

const createNotification = ({
  tx,
  notificationCodes,
  objectId,
  objectType,
  sendingDate
}: {
  tx: Prisma.TransactionClient;
  notificationCodes: NotificationCode[];
  objectId: string;
  objectType: string;
  sendingDate?: Date;
}) => {
  const returnValue = notificationCodes.map(async (code) => {
    const sendDateDefault = new Date();
    sendDateDefault.setMinutes(sendDateDefault.getMinutes() - 10);

    const notification = await tx.notification.findUnique({ where: { code: code }, include: { users: true, info: true } });
    const userQuery = replace(JSON.stringify(notification?.userQuery), [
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
    const users = await tx.user.findMany({
      where: JSON.parse(userQuery.length > 0 ? userQuery : '{}') as unknown as FilterUsers,
      include: { details: true }
    });

    const objectTypeToLanguage = objectTypeMap[objectType] ?? null;
    if (!objectTypeToLanguage) return;

    if (!notification || users.length === 0) {
      return;
    }

    const data = await Promise.all(
      users.map(async (us) => {
        const languageAbbr = us.details?.language.toUpperCase() ?? 'EN';

        const languageId = (await tx.language.findUnique({ where: { abbreviation: languageAbbr } }))?.id;
        const notInfo = notification?.info.find((x) => x.languageId === languageId) ?? notification?.info[0];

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
          sendingDate: sendingDate ?? sendDateDefault
        };
      })
    );

    return tx.notificationUser.createMany({
      data: data
    });
  });
  return Promise.all(returnValue);
};

export default createNotification;
