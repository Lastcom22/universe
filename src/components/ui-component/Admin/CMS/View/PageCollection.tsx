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
import ViewItemModal from './cards/Modal';
import ViewItemVideo from './cards/Video';
import { Divider } from '@mui/material';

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
      <div className=" p-4">
        <h2 className="mb-4 text-2xl"> {parse(info?.name ?? '')}</h2>
        <Divider className='my-6' />
        <Image src={page.image || '/assets/images/cms_page_default.png'} width={1280} height={350} alt="Descripción de la imagen" className="mx-auto my-auto h-96 object-contain" />
        <div className="my-5 text-center">{parse(info?.description ?? '')}</div>
      </div>
      <div className='m-0'>
        <div className="flex flex-1 flex-wrap">
          {page.PagesCollectionItems.map((item) => (
            <div key={item.id} className="w-full sm:w-1/4 p-2">
              {item.type === 'ARCHIVE' ? (
                <ViewItemArchive page={item} languageId={languageId} />
              ) : item.type === 'LINK' ? (
                <ViewItemLink page={item} languageId={languageId} />
              ) : item.type === 'ARTICLE' ? (
                <ViewItemArticle page={item} languageId={languageId} slug={page.path ?? ''} />
              ) : item.type === 'MODAL' ? (
                <ViewItemModal page={item} languageId={languageId} />
              ) : item.type === 'VIDEO' ? (
                <ViewItemVideo page={item} languageId={languageId} slug={page.path ?? ''} />
              ) : null}
            </div>
          ))}
        </div>
      </div>
      <b className='flex justify-end mr-8 text-sm p-5'>
        {page.PagesCollectionItems.length} ITEMS
      </b>
    </div>
  );
};

export default withLanguage(ViewPageCollection);
