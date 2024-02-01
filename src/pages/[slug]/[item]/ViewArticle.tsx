/* eslint-disable @typescript-eslint/no-explicit-any */
import BreadcrumbsIdea from '@/components/ui-component/Breadcrumbs';
//import useLocalizeOrDefault from '@/hooks/useLocalizeOrDefault';
import React from 'react';
import parse from 'html-react-parser';
import type { Language, PageCollectionItemAttachment, PageItemCollectionToTranslation, PagesCollectionItems } from '@prisma/client';
import Image from 'next/image';
import withLanguage, { type WithLanguageProps } from '@/hof/withLanguage';
import { FormatRelativeDate } from '@/utils/dates/newDateFormat';
//import type { PageItemToTranslation, Language } from '@prisma/client';

type CollectionItemFull = PagesCollectionItems & {
  attachments: PageCollectionItemAttachment[];
  translations: (PageItemCollectionToTranslation & { lang: Language })[];
};

const ViewArticleItem = ({ repositoryItem: CollectionItem, t, getLanguageId }: { repositoryItem: CollectionItemFull; t: any } & WithLanguageProps) => {
  const languageId = getLanguageId();
  const timestamp = CollectionItem?.createdAt ?? '';
  const isoString = timestamp ? new Date(timestamp).toISOString() : '';

  const info = CollectionItem?.translations?.find((x) => x.langId === languageId) || CollectionItem?.translations[0];
  return (
    <>
      <div className="flex w-full">
        <BreadcrumbsIdea id={CollectionItem?.id} name={info?.title ?? ''}/>
      </div>

      <div className="w-full bg-white p-10 shadow-md">
        <hr className="ml-10 mt-10" />
        <div className="px-10 py-10">
          <div className="mt-5">
            {CollectionItem?.image && (
              <Image
              src={CollectionItem?.image ?? ''}
              width={500}
              height={500}
              alt="Descripción de la imagen"
              className="max-h-[402px] w-full "
            />
            )}
          </div>
        </div>
        <div className='flex justify-end '>
          <div className='bg-green-600 p-1 rounded-lg text-neutral-50 text-sm'>
          {FormatRelativeDate(isoString ?? '', t)}
          </div>
         
          </div>
        <div className="p-8">
          
          {parse(info?.body ?? '')}
        </div>
      </div>
    </>
  );
};

export default withLanguage(ViewArticleItem);
