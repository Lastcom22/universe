import BreadcrumbsIdea from '@/components/ui-component/Breadcrumbs';
//import useLocalizeOrDefault from '@/hooks/useLocalizeOrDefault';
import React from 'react';
import parse from 'html-react-parser';
import type{ Language, PageCollectionItemAttachment, PageItemCollectionToTranslation, PagesCollectionItems } from '@prisma/client';
import Image from 'next/image';
import withLanguage, { type WithLanguageProps } from '@/hof/withLanguage';
//import type { PageItemToTranslation, Language } from '@prisma/client';

type CollectionItemFull = PagesCollectionItems & {
    attachments: PageCollectionItemAttachment[];
    translations: (PageItemCollectionToTranslation & { lang: Language })[];
  };

const ViewArticleItem = ({ repositoryItem: CollectionItem, getLanguageId }: { repositoryItem: CollectionItemFull } & WithLanguageProps) => {
    const languageId = getLanguageId();
    const formatter = new Intl.DateTimeFormat('es-ES', { dateStyle: 'long', timeStyle: 'medium' });
    const info = CollectionItem.translations.find((x) => x.langId === languageId) ?? CollectionItem.translations[0];
    return (
        <>
          <div className="flex w-full">
            <BreadcrumbsIdea />
          </div>
    
          <div className="w-full bg-white p-10 shadow-md">
            <hr className="ml-10 mt-10" />
            <div className="px-10 py-10">
              <div className="mt-5">
                <Image src={CollectionItem.image ?? ''} width={900} height={10000} alt="Descripción de la imagen"   className="w-full max-h-[302px] object-cover" />
              </div>
            </div>
            <div className='p-8'>
            {formatter.format(CollectionItem.createdAt)}
                {parse(info?.body ?? '')}
            </div>
          </div>
        </>
      );
};

export default withLanguage(ViewArticleItem);
