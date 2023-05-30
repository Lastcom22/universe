import { type Language } from '@prisma/client';
import { useLocale } from 'next-intl';

interface WithTranslations { translations: { lang: Language }[] }
interface WithIdeaInfo { ideaInfo: {language: Language}[]}

const useLocalizeOrDefault = () => {
  const locale = useLocale();

  return <T extends {lang?: Language, language?: Language}>(data: WithTranslations | WithIdeaInfo) => {
    let translation = null
    
    if (data.hasOwnProperty("translations")) {
      const castedData = data as WithTranslations
      translation = castedData.translations.find((tr) => tr.lang.abbreviation === locale.toUpperCase());
      if (!translation && castedData.translations.length) {
        translation = castedData.translations[0];
      }
    } else if (data.hasOwnProperty("ideaInfo")) {
      const castedData = data as WithIdeaInfo
      translation = castedData.ideaInfo.find((tr) => tr.language.abbreviation === locale.toUpperCase());
      if (!translation && castedData.ideaInfo.length) {
        translation = castedData.ideaInfo[0];
      }
    }
    
    return translation as T;
  };
};

export default useLocalizeOrDefault;
