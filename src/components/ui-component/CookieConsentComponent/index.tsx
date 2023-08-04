import { useTranslations } from 'next-intl';
import CookieConsent from 'react-cookie-consent';

const CookieConsentComponent = () => {
  const t = useTranslations('Cookie');
  return (
    <CookieConsent
      location="bottom"
      buttonText={t('buttonAccept')}
      cookieName="myAwesomeCookieName2"
      style={{ background: '#bdbdbd' }}
      buttonStyle={{ color: '#fff', background: '#ce3e13' }}
      expires={150}
    >
      <p className="text-black">{t('cookieText')}</p>
    </CookieConsent>
  );
};


export default CookieConsentComponent;
