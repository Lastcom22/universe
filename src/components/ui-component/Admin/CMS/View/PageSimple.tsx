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
import { Divider } from '@mui/material';

type CollectionItemFull = PagesCollectionItems & {
  attachments: PageCollectionItemAttachment[];
  translations: (PageItemCollectionToTranslation & { lang: Language })[];
};

type FullPage = Page & {
  pageInfo: pageToLanguage[];
  PagesCollectionItems: CollectionItemFull[];
};

const ViewPageSimple = ({ page, getLanguageId }: { page: FullPage } & WithLanguageProps) => {
  const languageId = getLanguageId();

  const info = page.pageInfo.find((x) => x.languageId === languageId) ?? page.pageInfo[0];

  return (
    <div>
      <div className="bg-gray-200 p-4">
        <h2 className="mb-4 text-2xl font-bold"> {parse(info?.name ?? '')}</h2>
        <Divider className='my-6'/>
        <Image src={page.image ?? ''} width={500} height={500} alt="Descripción de la imagen" className="mx-auto my-auto" />
      </div>
      <div className="m-9">{parse(info?.description ?? '')}</div>
    </div>
  );
};

export default withLanguage(ViewPageSimple);
