/* eslint-disable @typescript-eslint/no-unused-vars */
import { type Language } from '@prisma/client';
import { useCallback } from 'react';
import useUserLanguage from './useUserLanguage';

export interface WithTranslations { translations: { lang: Language }[] }
export interface WithIdeaInfo { ideaInfo: {language: Language}[]}

const useLocalizeOrDefault = () => {
  const [_, abbreviation] = useUserLanguage()
  const getLanguage = useCallback(() => {
    return abbreviation ?? "ES";
  }, [abbreviation]);

  return <T extends {lang?: Language, language?: Language}>(data: WithTranslations | WithIdeaInfo) => {
    let translation = null
    
    const locale = getLanguage()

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
