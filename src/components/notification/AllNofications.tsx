import { api } from '@/utils/api';
import { useState } from 'react';
import { useSession } from 'next-auth/react';
import { useTranslations } from 'next-intl';
import parse from 'html-react-parser';
import Pagination from '@/components/ui-component/Pagination';
import { useRouter } from 'next/router';

const AllNotifications = () => {
  const router = useRouter();
  const { data: session } = useSession();
  const [currentPage, setCurrentPage] = useState(parseInt((router.query.page as string) ?? 0));
  const elementsPerPage = 15;

  const { data: notificationsData, isLoading } = api.notificationUser.getByUserAll.useQuery({
     userId: session?.user.id,
     take: elementsPerPage,
     skip: currentPage * elementsPerPage,
    });
  const [notifications, notificationsCount] = isLoading ? [[], 0] : notificationsData?.length ? notificationsData : [[], 0];
  const t = useTranslations('AllNotifications');

  const goToNotificationObject = ({ id, link }: { id: string; link: string }) => {
    router.push(link)
      .then(() => {
        markAsSeen.mutateAsync({ id: id }).catch((err) => console.log(err));
      })
      .catch((err) => console.log(err));
  };
  const markAsSeen = api.notificationUser.markAsSeen.useMutation();

  const viewing = elementsPerPage * (currentPage + 1);

  return (
    <div>
    <div className="flex justify-center mb-8">
      <div className="w-full max-w-3xl">
        <h1 className="mb-4 text-2xl font-bold">{notificationsCount > 0 ? t('notifications-title') : ''}</h1>
        {notificationsCount > 0 ? (
          <div className="space-y-4 rounded-md bg-white p-6 shadow-lg">
            {notifications.map((notification) => (
              <div key={notification.id} className="flex rounded-md border-b p-2">
                <div
                  className="cursor-pointer hover:text-secondary quill-content"
                  onClick={() => goToNotificationObject({ id: notification.id, link: notification.link })}
                >
                  {parse(notification.text)}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-lg font-medium">{t('no-notifications')}</p>
        )}
      </div>
      
    </div>
    <Pagination
          viewing={viewing > notificationsCount ? notificationsCount : viewing}
          total={notificationsCount}
          elementsPerPage={elementsPerPage}
          currentPage={currentPage}
          isFirst={currentPage === 0}
          isLast={(currentPage + 1) * elementsPerPage >= notificationsCount}
          goToPage={(pageNum: number) => () => {
            router.query.page = pageNum.toString();
            void router.push(router);
            setCurrentPage(pageNum);
          }}
          prevPage={() =>
            setCurrentPage((prev) => {
              const tmp = prev - 1;
              const page = tmp < 0 ? 0 : tmp;
              router.query.page = page.toString();
              void router.push(router);
              return page;
            })
          }
          nextPage={() =>
            setCurrentPage((prev) => {
              const tmp = prev + 1;
              const page = tmp * elementsPerPage > notificationsCount ? notificationsCount / elementsPerPage - 1 : tmp;
              router.query.page = page.toString();
              void router.push(router);
              return page;
            })
          }
          firstPage={() => {
            router.query.page = '0';
            void router.push(router);
            setCurrentPage(0);
          }}
          lastPage={() => {
            const page = Math.ceil(notificationsCount / elementsPerPage) - 1;
            router.query.page = page.toString();
            void router.push(router);
            setCurrentPage(page);
          }}
        />
    </div>
  );
};

export default AllNotifications;
