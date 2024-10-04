/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable @typescript-eslint/no-floating-promises */
import BreadcrumbsIdea from '@/components/ui-component/Breadcrumbs';
import React from 'react';
import Player from 'react-player';
import parse from 'html-react-parser';
import type { Language, PageCollectionItemAttachment, PageItemCollectionToTranslation, PagesCollectionItems } from '@prisma/client';
import withLanguage, { type WithLanguageProps } from '@/hof/withLanguage';
import { FormatRelativeDate } from '@/utils/dates/newDateFormat';
import useUserLanguage from '@/hooks/useUserLanguage';

type CollectionItemFull = PagesCollectionItems & {
  attachments: PageCollectionItemAttachment[];
  translations: (PageItemCollectionToTranslation & { lang: Language })[];
};

const ViewVideoItem = ({
  repositoryItem: CollectionItem,
  getLanguageId
}: { repositoryItem: CollectionItemFull; t: any } & WithLanguageProps) => {
  const languageId = getLanguageId();
  const timestamp = CollectionItem?.createdAt ?? '';
  const isoString = timestamp ? new Date(timestamp).toISOString() : '';
  const langUser = useUserLanguage();

  const info = CollectionItem?.translations?.find((x) => x.langId === languageId) || CollectionItem?.translations[0];

  return (
    <>
      <div className="flex w-full">
        <BreadcrumbsIdea id={CollectionItem?.id} name={info?.title ?? ''} />
      </div>

      <div className="w-full bg-white p-10 shadow-md">
        <hr className="ml-10 mt-10" />
        <div className="px-10 py-10">
          <div className="mt-5 flex justify-center">
            <Player url={info?.url ?? ''} initialWidth={400} width={800} height={350} controls={true} loop={true}></Player>
          </div>
        </div>
        <div className="flex justify-end">
          <div className="rounded-lg bg-green-600 p-1 text-sm text-neutral-50">
            {FormatRelativeDate(isoString ?? '', langUser[1] === 'EN')}
          </div>
        </div>
        <div className="quill-content mx-auto p-8 text-center">{parse(info?.body ?? '')}</div>
      </div>
    </>
  );
};

export default withLanguage(ViewVideoItem);
