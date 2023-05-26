import { api } from '@/utils/api';
import { useState } from 'react';
import { type NotificationCode } from '@prisma/client';

export interface WithNotificationProps {
  sendNotification: ({ users, info }: { users: string[], info: {objectId?: string, objectName?: string}}) => void;
  setNotificationCode: (code: string) => void;
}

const replace = (text: string, changes: { initial?: string; final?: string }[]) => {
  return changes.reduce((acc, elem) => acc.replaceAll(elem.initial ?? '', elem.final ?? ''), text);
};

const withNotification = <P extends object>(
  WrappedComponent: React.ComponentType<P>
): React.FC<Omit<Omit<P, 'setNotificationCode'>, 'sendNotification'>> => {
  const Component = ({ ...props }: Omit<Omit<P, 'setNotificationCode'>, 'sendNotification'>) => {
    const [notificationCode, setNotificationCode] = useState<NotificationCode>();

    const { data: notification } = api.notification.get.useQuery({ code: notificationCode });

    const creationMutation = api.notificationUser.createMany.useMutation();

    const sendNotification = ({ users, info }: { users: string[]; info: {objectId?: string, objectName?: string} }) => {
      //TODO send email
      if (!notification || users.length === 0) return;
      const text = replace(notification.defaultText, [{ initial: '%id', final: info.objectId }, {initial: '%title', final: info.objectName}]);
      const link = replace(notification.defaultLink, [{ initial: '%id', final: info.objectId }]);
      creationMutation.mutateAsync({ users: users, link: link, notificationId: notification.id, text: text }).catch((err)=>console.log(err));
    };

    return <WrappedComponent {...(props as P)} sendNotification={sendNotification} setNotificationCode={setNotificationCode} />;
  };
  Component.displayName = 'withNotification';
  return Component;
};

export default withNotification;
