import type { NotificationToContest } from '@/pages/contests/[id]/notifications';
import { FormatRelativeDate } from '@/utils/dates/newDateFormat';
import withPermission, { type WithPermissionProps } from '@/hof/withPermission';
import parse from 'html-react-parser';
import { useTranslations } from 'next-intl';
import BreadcrumbsIdea from '../ui-component/Breadcrumbs';
import Link from 'next/link';
import NotAuthorized from '../ui-component/NotAuthorized';
import useUserLanguage from '@/hooks/useUserLanguage';

const ViewNotificationsToContest = ({
  uniqueNotifications,
  contestId,
  contestName,
  checkPermission
}: {
  uniqueNotifications: NotificationToContest[];
  contestId: string;
  contestName?: string;
} & WithPermissionProps) => {
  const t = useTranslations('Contest');
  const langUser = useUserLanguage();

  const isAllowed = checkPermission('update_contest');

  return (
    <>
      {isAllowed === false && <NotAuthorized />}
      {isAllowed && (
        <>
          <BreadcrumbsIdea id={contestId} name={contestName ?? 'none'} />
          <div className="mx-auto mt-12 sm:max-w-3xl">
            <h2 className="mb-8 text-2xl font-semibold">{t('notificationsSend')}</h2>
            <ul className="divide-y divide-gray-300">
              {uniqueNotifications.map((notification, index) => {
                const formatDate = FormatRelativeDate((notification.sendingDate as unknown as string) ?? '', langUser[1] === 'EN');
                return (
                  <li key={index} className="py-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <Link href={`/admin/config/notifications/${notification.notificationId}/view`}>
                          <h3 className="text-lg font-semibold hover:text-secondary">{notification.notification.name}</h3>
                        </Link>
                        <p className="quill-content text-sm text-gray-500">{parse(notification.text)}</p>
                      </div>
                      <p className="text-sm text-gray-500">{formatDate}</p>
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>
        </>
      )}
    </>
  );
};

export default withPermission(ViewNotificationsToContest);
