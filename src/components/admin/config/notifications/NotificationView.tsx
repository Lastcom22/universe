import { useRef, useState } from 'react';
import { useTranslations } from 'next-intl';
import { useRouter } from 'next/router';
import parse from 'html-react-parser';

import withPermission, { type WithPermissionProps } from '@/hof/withPermission';
import { api } from '@/utils/api';
import Button from '@/components/ui-component/Button';
import withNotification, { type WithNotificationProps } from '@/hof/withNotification';
import { type IconProp } from '@fortawesome/fontawesome-svg-core';
import Loader from '@/components/ui-component/Loader';
import ModalConfirmationDelete from '@/components/ui-component/ModalConfirmationDelete';
import NotAuthorized from '@/components/ui-component/NotAuthorized';

import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faCheckSquare, faTimesRectangle } from '@fortawesome/free-regular-svg-icons';


const NotificationView = ({ checkPermission, sendNotifications }: WithPermissionProps & WithNotificationProps) => {
  const t = useTranslations('Notification');
  const router = useRouter();
  const dialogRef = useRef();
  const [open, setOpen] = useState(false);

  const id = router.query.id as string;
  const { data: notification, isLoading } = api.notification.getById.useQuery({ id: id });
  const { data: languageData } = api.language.getAll.useQuery();

  const sendNotification = api.notification.sendCommunications.useMutation();

  const isAllowed = checkPermission('view_notification');

  const sendCommunications = () => {
    sendNotification
      .mutateAsync()
      .then(() => {
        sendNotifications();
        setOpen(false);
        window.alert('Las notificaciones se han enviado correctamente');
      })
      .catch((err) => console.log(err));
  };

  const goToUpdate = () => {
    router.push(`/admin/config/notifications/${id}/update`).catch((err) => console.log(err));
  };

  const handleClose = () => {
    setOpen(false);
  };

  if (isLoading) {
    return <Loader />;
  }

  return (
    <div className="w-full">
      <ModalConfirmationDelete
        ref={dialogRef}
        open={open}
        closeModal={handleClose}
        onConfirm={sendCommunications}
        messageDialog={t('messageDialog')}
        textButton={t('send')}
      />
      <div className="py-8">
        <h1 className="relative mb-2 text-2xl font-semibold">
          {notification?.name}
          <FontAwesomeIcon
            title={notification?.active ? t('active') : t('deactivated')}
            icon={notification?.active ? (faCheckSquare as IconProp) : (faTimesRectangle as IconProp)}
            size="xs"
            className={`absolute right-0 top-0 mb-1 pl-4 ${notification?.active ? 'text-green-500' : 'text-red-500'} `}
          />
        </h1>
        <p className="mb-5">
          <b>{t('code.title')}: </b>
          {notification?.code}
        </p>
        <p className="mb-5 flex">
          <b className="mr-1">{t('status')}: </b>
          {notification?.active ? <p className="text-green-500">{t('active')}</p> : <p className="text-red-500">{t('deactivated')}</p>}
        </p>
      </div>
      <div className="w-full bg-white px-5 py-10 shadow shadow-gray-400">
        {!isAllowed && <NotAuthorized />}
        {isAllowed && (
          <>
            {notification?.info.map((x) => {
              return (
                <div className="mb-4 mt-9 rounded-lg border p-4 shadow-lg" key={x.id}>
                  <h4 className="mb-2 text-xl font-semibold">{languageData?.find((l) => l.id === x.languageId)?.name ?? ''}</h4>
                  <p className="mb-2">
                    <b>{t('subject.title')}: </b>
                    {x.defaultSubject}
                  </p>
                  <p className="mb-2">
                    <b>{t('link.title')}: </b>
                    {x.defaultLink}
                  </p>
                  {notification?.code === 'NoticePriorToStartContest' ||
                    (notification?.code === 'AdvanceNoticeAtTheEndOfTheContest' && (
                      <p className="mb-2">
                        <b>{t('diffTime.title')}: </b>
                        {notification.timeDifference}
                      </p>
                    ))}
                  <p className="mb-2">
                    <b>{t('text.title')}: </b>
                    <div className="prose">{parse(x.defaultText)}</div>
                  </p>
                  <p className="quill-content">
                    <b>{t('email.title')}: </b>
                    {parse(x.defaultEmailText)}
                  </p>
                </div>
              );
            })}
            <div className="flex w-full flex-1 flex-row justify-end gap-3">
              <Button
                classButton="w-56 text-white"
                label={t('edit')}
                onClick={() => {
                  goToUpdate();
                }}
              />
              {notification?.code === 'CommunicationsToAllUsers' && (
                <Button
                  classButton="w-56 text-white"
                  label={t('send')}
                  onClick={() => {
                    setOpen(true);
                  }}
                />
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default withPermission(withNotification(NotificationView));
