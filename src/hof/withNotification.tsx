import { api } from '@/utils/api';
import { useState } from 'react';
import { type NotificationCode } from '@prisma/client';

export interface WithNotificationProps {
  sendNotification: ({
    users,
    info
  }: {
    users: { id: string; email: string | null }[];
    info: { objectId?: string; objectName?: string };
  }) => void;
  setNotificationCode: (code: string) => void;
}

const replace = (text: string, changes: { initial?: string; final?: string }[]) => {
  return changes.reduce((acc, elem) => acc.replaceAll(elem.initial ?? '', elem.final ?? ''), text);
};

const sendEmail = ({ users, textEmail, link, subject }: { users: string[]; textEmail: string; link: string, subject: string }) => {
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
  }).catch((err)=>console.log(err));
};

const withNotification = <P extends object>(
  WrappedComponent: React.ComponentType<P>
): React.FC<Omit<Omit<P, 'setNotificationCode'>, 'sendNotification'>> => {
  const Component = ({ ...props }: Omit<Omit<P, 'setNotificationCode'>, 'sendNotification'>) => {
    const [notificationCode, setNotificationCode] = useState<NotificationCode>();

    const { data: notification } = api.notification.get.useQuery({ code: notificationCode });

    const creationMutation = api.notificationUser.createMany.useMutation();

    const sendNotification = ({
      users,
      info
    }: {
      users: { id: string; email: string }[];
      info: { objectId?: string; objectName?: string };
    }) => {
      if (!notification || users.length === 0) return;

      const [text, textEmail, subject, link] = [notification.defaultText, notification.defaultEmailText, notification.defaultLink, notification.defaultLink].map((x) =>
        replace(x, [
          { initial: '%id', final: info.objectId },
          { initial: '%title', final: info.objectName }
        ])
      );
      creationMutation
        .mutateAsync({ users: users.map((x) => x.id), link: link ?? '', notificationId: notification.id, text: text ?? '' })
        .then(() => sendEmail({ users: users.map((x) => x.email), textEmail: textEmail ?? '', link: link ?? '', subject: subject ?? '' }))
        .catch((err) => console.log(err));
    };

    return <WrappedComponent {...(props as P)} sendNotification={sendNotification} setNotificationCode={setNotificationCode} />;
  };
  Component.displayName = 'withNotification';
  return Component;
};

export default withNotification;
