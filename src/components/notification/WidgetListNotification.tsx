import { api } from '@/utils/api';
import { Divider } from '@mui/material';
import { type NotificationUser } from '@prisma/client';
import { useRouter } from 'next/router';
import parse from 'html-react-parser';

const WidgetNotificationList = ({ notifications, callback }: { notifications: NotificationUser[]; callback: () => void }) => {
  const router = useRouter();

  const goToNotificationObject = ({ id, link }: { id: string; link: string }) => {
    router
      .push(link)
      .then(() => {
        callback();
        markAsSeen.mutateAsync({ id: id }).catch((err) => console.log(err));})
      .catch((err) => console.log(err));
  };

  const markAsSeen = api.notificationUser.markAsSeen.useMutation();

  return (
    <>
      {notifications.map((not, index) => {
        return (
          <div key={not.id}>
            <div key={not.id} onClick={() => goToNotificationObject({ id: not.id, link: not.link })}>
              <div className="py-2 text-xs">{parse(not.text)}</div>
            </div>
            {index !== notifications.length - 1 && <Divider />}
          </div>
        );
      })}
    </>
  );
};

export default WidgetNotificationList;
