import { api } from '@/utils/api';
//import type { NotificationUser } from '@prisma/client';
import { useSession } from 'next-auth/react';
import { useTranslations } from 'next-intl';
import parse from 'html-react-parser';
import { useRouter } from 'next/router';

const AllNotifications = () => {
  const { data: session } = useSession();
  const { data: notificationsData, isLoading } = api.notificationUser.getByUser.useQuery({ userId: session?.user.id });
  const [notifications, notificationsCount] = isLoading ? [[], 0] : notificationsData?.length ? notificationsData : [[], 0];
  const t = useTranslations('Header');
  const router = useRouter();

  const goToNotificationObject = ({ id, link }: { id: string; link: string }) => {
    router.push(link)
      .then(() => {
        markAsSeen.mutateAsync({ id: id }).catch((err) => console.log(err));
      })
      .catch((err) => console.log(err));
  };
   const markAsSeen = api.notificationUser.markAsSeen.useMutation();
   
  return (
    <div className="flex justify-center">
      <div className="w-full max-w-3xl">
        <h1 className="mb-4 text-2xl font-bold">{notificationsCount > 0 ? t('allNotifications.notifications-title') : ''}</h1>
        {notificationsCount > 0 ? (
          <div className="space-y-4 rounded-md bg-white p-6 shadow-lg">
            {notifications.map((notification) => (
              <div key={notification.id} className="flex rounded-md border-b p-2">
                <div
                  className="flex cursor-pointer hover:text-secondary"
                  onClick={() => goToNotificationObject({ id: notification.id, link: notification.link })}
                >
                  {parse(notification.text)}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-lg font-medium">{t('allNotifications.no-notifications')}</p>
        )}
      </div>
    </div>
  );
};

export default AllNotifications;
