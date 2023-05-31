import { api } from '@/utils/api';
import { useMemo, useState } from 'react';
import { type NotificationCode } from '@prisma/client';
import withLanguage, { type WithLanguageProps } from '@/hof/withLanguage';

/**
 * Usage:
 * Add these methods to the component declaration:
 * - setNotificationCode
 * - sendNotification
 * from the type WithNotificationAndLanguageProps
 * At some point of the component notifications write:
 *   setNotificationCode(NotificationCode.AcceptedContributionOnIdea);
 * When the notification has to be send use:
 * sendNotification({ objectId: idea.id, objectName: ideaInfo?.info.title } );
 * If you want to send it at some point in the future, add sendingDate with the desired date to sendNotification params
 * Enjoy
 */
export interface WithNotificationAndLanguageProps extends WithLanguageProps {
  sendNotification: ({ objectId, objectName, sendingDate }: { objectId?: string; objectName?: string, sendingDate?: Date }) => void;
  setNotificationCode: (code: string) => void;
}

export type FilterUsers = {
  email?: { contains: string };
  categories?: { some?: { id?: { in?: string[] } } };
  OR?: {
    rooms?: { some?: { id?: { in?: string[] } } };
    ideas?: { some?: { id?: { in?: string[] } } };
    contests?: { some?: { id?: { in?: string[] } } };
  }[];
};

const replace = (text: string, changes: { initial?: string; final?: string }[]) => {
  return changes.reduce((acc, elem) => acc.replaceAll(elem.initial ?? '', elem.final ?? ''), text);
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

export const sendNotificacionEmail = ({
  users,
  textEmail,
  link,
  subject
}: {
  users: string[];
  textEmail: string;
  link: string;
  subject: string;
}) => {
  fetch('/api/sendMail', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json'
    },
    body: JSON.stringify({
      text: textEmail,
      link: link,
      users: users,
      subject: subject
    })
  }).catch((err) => console.log(err));
};

const withNotificationAndLanguage = <P extends WithNotificationAndLanguageProps & object>(
  WrappedComponent: React.ComponentType<P>
): React.FC<Omit<Omit<Omit<P, 'setNotificationCode'>, 'sendNotification'>, 'getLanguageId'>> => {
  const Component = ({ getLanguageId, ...props }: Omit<Omit<P, 'setNotificationCode'>, 'sendNotification'>) => {
    const [notificationCode, setNotificationCode] = useState<NotificationCode>();

    const { data: notification } = api.notification.get.useQuery({ code: notificationCode, active: true });

    const creationMutation = api.notificationUser.createMany.useMutation();
    const { data: userData, isLoading } = api.users.getAll.useQuery({ where: notification?.userQuery as unknown as FilterUsers });
    const [users, totalUsers] = isLoading ? [[], 0] : userData ?? [[], 0];

    const language = getLanguageId();

    const info = useMemo(() => {
      return notification?.info.find((x) => x.languageId === language) ?? notification?.info[0];
    }, [notification, language]);

    const sendNotification = ({ objectId, objectName, sendingDate }: { objectId?: string; objectName?: string; sendingDate?: Date }) => {
      if (!notification || totalUsers === 0) return;

      const [text, textEmail, subject, link] = replaceNotificationInfo({
        objectId,
        objectName,
        defaultText: info?.defaultText ?? '',
        defaultEmailText: info?.defaultEmailText ?? '',
        defaultSubject: info?.defaultSubject ?? '',
        defaultLink: info?.defaultLink ?? ''
      });

      creationMutation
        .mutateAsync({
          users: users.map((user) => user.id),
          link: link ?? '',
          notificationId: notification.id,
          text: text ?? '',
          sendingDate: sendingDate,
          emailText: textEmail ?? '',
          emailSubject: subject ?? '',
          sent: sendingDate === undefined,
          sentAt: sendingDate !== undefined ? undefined : new Date()
        })
        .then(() => {
          if (!sendingDate) {
            sendNotificacionEmail({
              users: users?.map((user) => user.email ?? ''),
              textEmail: textEmail ?? '',
              link: link ?? '',
              subject: subject ?? ''
            });
          }
        })
        .catch((err) => console.log(err));
    };

    return (
      <WrappedComponent
        {...(props as P)}
        sendNotification={sendNotification}
        setNotificationCode={setNotificationCode}
        getLanguageId={getLanguageId}
      />
    );
  };
  Component.displayName = 'withNotificationAndLanguage';
  return withLanguage(Component);
};

export default withNotificationAndLanguage;
