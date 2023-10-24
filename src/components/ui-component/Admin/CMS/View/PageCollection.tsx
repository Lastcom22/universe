import React from 'react';
import parse from 'html-react-parser';
import type {
  Language,
  Page,
  PageItemCollectionToTranslation,
  PagesCollectionItems,
  PageCollectionItemAttachment,
  pageToLanguage
} from '@prisma/client';
import Image from 'next/image';
import withLanguage, { type WithLanguageProps } from '@/hof/withLanguage';
import ViewItemArchive from './cards/archive';
import ViewItemLink from './cards/Link';
import ViewItemArticle from './cards/Article';


type CollectionItemFull = PagesCollectionItems & {
  attachments: PageCollectionItemAttachment[];
  translations: (PageItemCollectionToTranslation & { lang: Language })[];
};

type FullPage = Page & {
  pageInfo: pageToLanguage[];
  PagesCollectionItems: CollectionItemFull[];
};

const ViewPageCollection = ({ page, getLanguageId }: { page: FullPage } & WithLanguageProps) => {
  const languageId = getLanguageId();

  const info = page.pageInfo.find((x) => x.languageId === languageId) ?? page.pageInfo[0];

  return (
    <div>
      <div className="bg-gray-200 p-4">
        <h2 className="mb-2 text-2xl font-bold"> {parse(info?.name ?? '')}</h2>
        <Image src={page.image ?? ''} width={500} height={500} alt="Descripción de la imagen" className="mx-auto my-auto" />
        <div className="my-5">{parse(info?.description ?? '')}</div>
      </div>
      <div className="flex flex-wrap">
        {page.PagesCollectionItems.map((item) => (
          <div key={item.id} className="w-full p-2 sm:w-1/2 md:w-1/3 lg:w-1/4 xl:w-1/5">
            {item.type === 'ARCHIVE' ? (
              <ViewItemArchive page={item} languageId={languageId} />
            ) : item.type === 'LINK' ? (
              <ViewItemLink page={item} languageId={languageId} />
            ) : item.type === 'ARTICLE' ? (
                <ViewItemArticle page={item} languageId={languageId} slug={page.path ?? ''}/>
            ) : (null)
           }
          </div>
        ))}
      </div>
    </div>
  );
};

export default withLanguage(ViewPageCollection);
