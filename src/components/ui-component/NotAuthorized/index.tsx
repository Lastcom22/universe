import { useTranslations } from 'next-intl';

const NotAuthorized = () => {
  const t = useTranslations('Unauthorized');
  return (
    <>
      <h1>{t('title')}</h1>
      <p>{t('message')}</p>
    </>
  );
};

export default NotAuthorized;
