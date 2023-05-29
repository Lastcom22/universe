import { type Language } from '@prisma/client';
import { useLocale } from 'next-intl';

const useLocalizeOrDefault = () => {
  const locale = useLocale();

  return (data: { translations: { lang: Language }[] }) => {
    let translation = data.translations.find((tr) => tr.lang.abbreviation === locale.toUpperCase());
    if (!translation && data.translations.length) {
      translation = data.translations[0];
    }
    return translation;
  };
};

export default useLocalizeOrDefault;
