import withPermission, { type WithPermissionProps } from '@/hof/withPermission';
import { api } from '@/utils/api';
import { useTranslations } from 'next-intl';
import { useRouter } from 'next/router';
import NotAuthorized from '../ui-component/NotAuthorized';
import parse from 'html-react-parser';
import Button from '@/components/ui-component/Button';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faCheckSquare, faTimesRectangle } from '@fortawesome/free-regular-svg-icons';
import { type IconProp } from '@fortawesome/fontawesome-svg-core';

const DetailNotification = ({ checkPermission }: WithPermissionProps) => {
  const t = useTranslations('Notification');
  const router = useRouter();
  const id = router.query.id as string;

  const { data: notification, isLoading } = api.notification.getById.useQuery({ id: id });
  const { data: languageData } = api.language.getAll.useQuery();

  const isAllowed = checkPermission('view_notification');

  const goToUpdate = () => {
    router.push(`/admin/config/notifications/${id}/update`).catch((err) => console.log(err));
  };

  if (isLoading) {
    return <></>;
  }
  return (
    <div className="flex justify-center">
      <div className="w-full sm:w-4/6 bg-white px-5 pb-10 pt-10 shadow shadow-gray-400">
        {!isAllowed && <NotAuthorized />}
        {isAllowed && (
          <>
            <h1>
              {notification?.name}{' '}
              <FontAwesomeIcon
                title={t('active')}
                icon={notification?.active ? faCheckSquare as IconProp : faTimesRectangle as IconProp}
                size="xs"
                className="mb-1 pl-10"
              />
            </h1>
            <p>
              <b>{t('code.title')}</b>: {notification?.code}
            </p>
            <p>
              <b>{t('query.title')}</b>: {JSON.stringify(notification?.userQuery)}
            </p>
            <p>
              {notification?.users?.map((u, index) => {
                return (
                  <div key={u.id}>
                    {u.email}
                    {index < notification?.users.length - 1 ? ', ' : ''}
                  </div>
                );
              })}
            </p>
            {notification?.info.map((x) => {
              return (
                <div key={x.id}>
                  <br></br>
                  <h4>{languageData?.find((l) => l.id === x.languageId)?.name ?? ''}</h4>
                  <p>
                    <b>{t('subject.title')}</b>: {x.defaultSubject}
                  </p>
                  <p>
                    <b>{t('link.title')}</b>: {x.defaultLink}
                  </p>
                  <b>{t('text.title')}</b>: {parse(x.defaultText)}
                  <b>{t('email.title')}</b>: {parse(x.defaultEmailText)}
                </div>
              );
            })}
            <div className="flex w-full flex-1 flex-row justify-end">
              <Button
                classButton="w-56 text-white"
                label={t('edit')}
                onClick={() => {
                  goToUpdate();
                }}
              />
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default withPermission(DetailNotification);
