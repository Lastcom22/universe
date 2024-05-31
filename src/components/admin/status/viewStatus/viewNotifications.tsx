import parse from 'html-react-parser';
import { api } from '@/utils/api';
import { useTranslations } from 'next-intl';
import { CircularProgress } from '@mui/material';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faCheckSquare, faTimesRectangle } from '@fortawesome/free-regular-svg-icons';
import { type IconProp } from '@fortawesome/fontawesome-svg-core';

const ViewNotifications = ({ id }: { id: string }) => {
  const { data: notification, isLoading } = api.notification.get.useQuery({ code: id });
  const { data: languageData } = api.language.getAll.useQuery();

  const t = useTranslations('Notification');

  if (isLoading) {
    return (
      <div className="flex justify-center">
        <CircularProgress />
      </div>
    );
  }

  return (
    <>
      <div className="w-full bg-white px-5 pb-10 pt-10 shadow shadow-gray-400">
        <div className="flex gap-5">
          <h3 className="-mt-2">{t('active')}: </h3>
          <FontAwesomeIcon
            title={t('active')}
            icon={notification?.active ? (faCheckSquare as IconProp) : (faTimesRectangle as IconProp)}
            size="lg"
            className={`${notification?.active ? 'text-green-500 ' : 'text-red-500'}`}
          />
        </div>
        {notification?.info.map((x) => {
          return (
            <div className="my-5 mb-4 mt-9 rounded-lg border p-4 shadow-lg" key={x.id}>
              <h4 className="mb-2 text-xl font-semibold">{languageData?.find((l) => l.id === x.languageId)?.name ?? ''}</h4>
              <p className="mb-2">
                <b>{t('subject.title')}: </b>
                {x.defaultSubject}
              </p>
              <p className="mb-2">
                <b>{t('link.title')}: </b>
                {x.defaultLink}
              </p>
              <p className="mb-2">
                <b>{t('text.title')}: </b>
                <div className="prose">{parse(x.defaultText)}</div>
              </p>
              <p className='quill-content'>
                <b>{t('email.title')}: </b>
                {parse(x.defaultEmailText)}
              </p>
            </div>
          );
        })}
      </div>
    </>
  );
};

export default ViewNotifications;
