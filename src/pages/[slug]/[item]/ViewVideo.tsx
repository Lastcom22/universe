import BreadcrumbsIdea from '@/components/ui-component/Breadcrumbs';
//import useLocalizeOrDefault from '@/hooks/useLocalizeOrDefault';
import React from 'react';
import parse from 'html-react-parser';
import type { Language, PageCollectionItemAttachment, PageItemCollectionToTranslation, PagesCollectionItems } from '@prisma/client';
import withLanguage, { type WithLanguageProps } from '@/hof/withLanguage';
import { formatRelativeDate } from '@/utils/dates/newDateFormat';
import { obtenerIDDeYouTube } from '@/utils/FormatVideo/youtubeFormat';
//import type { PageItemToTranslation, Language } from '@prisma/client';

type CollectionItemFull = PagesCollectionItems & {
  attachments: PageCollectionItemAttachment[];
  translations: (PageItemCollectionToTranslation & { lang: Language })[];
};

const ViewVideoItem = ({ repositoryItem: CollectionItem, getLanguageId }: { repositoryItem: CollectionItemFull } & WithLanguageProps) => {
  const languageId = getLanguageId();
  const timestamp = CollectionItem?.createdAt ?? '';
  const isoString = timestamp ? new Date(timestamp).toISOString() : '';

  const info = CollectionItem?.translations?.find((x) => x.langId === languageId) || CollectionItem?.translations[0];
  const video = obtenerIDDeYouTube(info?.url ?? '');

  return (
    <>
      <div className="flex w-full">
        <BreadcrumbsIdea id={CollectionItem?.id} name={info?.title ?? ''} />
      </div>

      <div className="w-full bg-white p-10 shadow-md">
        <hr className="ml-10 mt-10" />
        <div className="px-10 py-10">
          <div className="mt-5">
            <iframe
              className="w-full"
              height="370"
              src={`https://www.youtube.com/embed/${video ?? ''}`}
              frameBorder="0"
              allowFullScreen
            ></iframe>
          </div>
        </div>
        <div className="flex justify-end">
          <div className="rounded-lg bg-green-600 p-1 text-sm text-neutral-50">{formatRelativeDate(isoString ?? '')}</div>
        </div>
        <div className="mx-auto p-8 text-center">{parse(info?.body ?? '')}</div>
      </div>
    </>
  );
};

export default withLanguage(ViewVideoItem);

