/* eslint-disable @typescript-eslint/no-unused-vars */
import { type RoomToLanguage, type Language } from '@prisma/client';
import { useCallback } from 'react';
import useUserLanguage from './useUserLanguage';
import { env } from '@/env.mjs';

export interface WithTranslations {
  translations: { lang: Language }[];
}
export interface WithIdeaInfo {
  ideaInfo: { language: Language }[];
}
export interface WithContestInfo {
  contestInfo: { language: Language }[];
}
export interface WithRoomInfo {
  roomInfo: { language: Language }[];
}
export interface WithPageInfo {
  pageInfo: { language: Language }[];
}

const langDefault = env.NEXT_PUBLIC_CONFIG_DEFAULT_INTERFACE_LANGUAGE;

const useLocalizeOrDefault = () => {
  const [_, abbreviation] = useUserLanguage();
  const getLanguage = useCallback(() => {
    return abbreviation ?? langDefault;
  }, [abbreviation]);

  return <T extends { lang?: Language; language?: Language }>(data: WithTranslations | WithIdeaInfo | WithRoomInfo | WithPageInfo | WithContestInfo) => {
    let translation = null;

    const locale = getLanguage();

    if (data.hasOwnProperty('translations')) {
      const castedData = data as WithTranslations;
      translation = castedData.translations.find((tr) => tr.lang.abbreviation === locale.toUpperCase());
      if (!translation && castedData.translations.length) {
        translation = castedData.translations[0];
      }
    } else if (data.hasOwnProperty('ideaInfo')) {
      const castedData = data as WithIdeaInfo;
      translation = castedData.ideaInfo.find((tr) => tr.language.abbreviation === locale.toUpperCase());
      if (!translation && castedData.ideaInfo.length) {
        translation = castedData.ideaInfo[0];
      }
    } else if (data.hasOwnProperty('roomInfo')) {
      const castedData = data as WithRoomInfo;
      translation = castedData.roomInfo.find((tr) => tr.language.abbreviation === locale.toUpperCase());
      if (!translation && castedData.roomInfo.length) {
        translation = castedData.roomInfo[0];
      }
    } else if (data.hasOwnProperty('pageInfo')) {
      const castedData = data as WithPageInfo;
      translation = castedData.pageInfo.find((tr) => tr.language.abbreviation === locale.toUpperCase());
      if (!translation && castedData.pageInfo.length) {
        translation = castedData.pageInfo[0];
      }
    } else if (data.hasOwnProperty('contestInfo')) {
      const castedData = data as WithContestInfo;
      translation = castedData.contestInfo.find((tr) => tr.language.abbreviation === locale.toUpperCase());
      if (!translation && castedData.contestInfo.length) {
        translation = castedData.contestInfo[0];
      }
    }

    return translation as T;
  };
};

export default useLocalizeOrDefault;
