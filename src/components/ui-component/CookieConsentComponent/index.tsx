import { useTranslations } from 'next-intl';
import CookieConsent from 'react-cookie-consent';

const CookieConsentComponent = () => {
  const t = useTranslations('Cookie');
  return (
    <CookieConsent
      location="bottom"
      buttonText={t('buttonAccept')}
      cookieName="myAwesomeCookieName2"
      style={{ background: '#f2f2f2' }}
      buttonStyle={{ color: '#fff', background: '##2e71df', borderRadius: '5px' }}
      expires={150}
    >
      <p className="text-black text-xs">{t('cookieText')}</p>
    </CookieConsent>
  );
};


export default CookieConsentComponent;
