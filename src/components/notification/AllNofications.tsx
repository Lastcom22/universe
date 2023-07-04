import { api } from '@/utils/api';
//import type { NotificationUser } from '@prisma/client';
import { useSession } from 'next-auth/react';
import { useTranslations } from 'next-intl';
import parse from 'html-react-parser';


const AllNotifications = () => {
    const { data: session } = useSession();
    const { data: notificationsData, isLoading } = api.notificationUser.getByUser.useQuery({ userId: session?.user.id });
    const [notifications, notificationsCount] = isLoading ? [[], 0] : notificationsData?.length ? notificationsData : [[], 0];
    const t = useTranslations('Header');

    return (
        <div className="flex justify-center">
            <div className="max-w-3xl w-full">
                <h1 className="text-2xl font-bold mb-4">{notificationsCount > 0 ? t('allNotifications.notifications_title') : ""}</h1>
                {notificationsCount > 0 ? (
                    <div className="space-y-4 bg-white p-6 rounded-md shadow-lg">
                        {notifications.map((notification) => (
                            <div key={notification.id} className="border-b rounded-md p-2 flex">
                                <div className="flex">{parse(notification.text)}</div>
                            </div>
                        ))}
                    </div>
                ) : (
                    <p className="text-lg font-medium">{t('allNotifications.no_notifications')}</p>
                )}
            </div>
        </div>
    );

};

export default AllNotifications;
