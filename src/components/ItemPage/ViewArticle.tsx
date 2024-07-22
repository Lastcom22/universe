/* eslint-disable @typescript-eslint/no-explicit-any */
import BreadcrumbsIdea from '@/components/ui-component/Breadcrumbs';
//import useLocalizeOrDefault from '@/hooks/useLocalizeOrDefault';
import React from 'react';
import parse from 'html-react-parser';
import type { Language, PageCollectionItemAttachment, PageItemCollectionToTranslation, PagesCollectionItems } from '@prisma/client';
import Image from 'next/image';
import withLanguage, { type WithLanguageProps } from '@/hof/withLanguage';
import { FormatRelativeDate } from '@/utils/dates/newDateFormat';
import useUserLanguage from '@/hooks/useUserLanguage';
import { env } from '@/env.mjs';
//import type { PageItemToTranslation, Language } from '@prisma/client';

type CollectionItemFull = PagesCollectionItems & {
  attachments: PageCollectionItemAttachment[];
  translations: (PageItemCollectionToTranslation & { lang: Language })[];
};

const ViewArticleItem = ({ repositoryItem: CollectionItem, getLanguageId }: { repositoryItem: CollectionItemFull; t: any } & WithLanguageProps) => {
  const languageId = getLanguageId();
  const timestamp = CollectionItem?.createdAt ?? '';
  const isoString = timestamp ? new Date(timestamp).toISOString() : '';
  const langUser = useUserLanguage();

  const isRepsol = env.NEXT_PUBLIC_CONFIG_CLIENT === 'universe_hackia' || env.NEXT_PUBLIC_CONFIG_CLIENT === 'universe_repsol';

  const info = CollectionItem?.translations?.find((x) => x.langId === languageId) || CollectionItem?.translations[0];
  return (
    <>
      <div className="flex w-full">
        <BreadcrumbsIdea id={CollectionItem?.id} name={info?.title ?? ''}/>
      </div>

      <div className="w-full bg-white p-10 shadow-md">
        <h1 className={`${isRepsol ? 'text-[#ff6200]' : 'text-secondary'} quill-content`}>{info?.title}</h1>
        <hr className="ml-10 mt-10" />
        <div className="px-10 py-10">
          <div className="mt-5">
            {CollectionItem?.image && (
              <Image
              src={CollectionItem?.image ?? ''}
              width={500}
              height={500}
              alt="error de la imagen"
              className="h-auto w-full "
            />
            )}
          </div>
        </div>
        <div className='flex justify-end '>
          <div className='bg-primary p-1 rounded-lg text-neutral-50 text-sm'>
          {FormatRelativeDate(isoString ?? '', langUser[1] === 'EN')}
          </div>
         
          </div>
        <div className="p-8 quill-content">
          
          {parse(info?.body ?? '')}
        </div>
      </div>
    </>
  );
};

export default withLanguage(ViewArticleItem);
