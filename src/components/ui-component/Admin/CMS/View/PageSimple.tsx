/* eslint-disable @typescript-eslint/no-misused-promises */
import React from 'react';
import type {
  Language,
  Page,
  PageItemCollectionToTranslation,
  PagesCollectionItems,
  PageCollectionItemAttachment,
  pageToLanguage,
} from '@prisma/client';
import Image from 'next/image';
import withLanguage, { type WithLanguageProps } from '@/hof/withLanguage';
import Widgets from '@/components/widgets';
import { type EdgeConfig } from '@/types/edge_config';
import { ParceHtmlDOMPurify } from '@/utils/sanitizedHtml';

type CollectionItemFull = PagesCollectionItems & {
  attachments: PageCollectionItemAttachment[];
  translations: (PageItemCollectionToTranslation & { lang: Language })[];
};

export type FullPage = Page & {
  pageInfo: pageToLanguage[];
  PagesCollectionItems: CollectionItemFull[];
};

const ViewPageSimple = ({ page, settings, slug, getLanguageId }: { page: FullPage; settings: EdgeConfig; slug: string } & WithLanguageProps) => {
  const languageId = getLanguageId();

  const info = page.pageInfo.find((x) => x.languageId === languageId) ?? page.pageInfo[0];

  return (
    <div className="p-2 shadow-md">
      <div className="h-300 flex items-center justify-center">
        {page.image && (
          <div className="max-w-full">
            <Image src={page.image ?? ''} width={700} height={100} alt="Descripción de la imagen" />
          </div>
        )}
      </div>
      <div className="mx-auto">
        <div>
          <div className="mx-auto quill-content">{ParceHtmlDOMPurify(info?.description ?? '')}</div>
        </div>
      </div>
      <div className="mx-auto w-full max-w-6xl p-9">
         <Widgets slug={slug} settings={settings}/>
      </div>
    </div>
  );
};

export default withLanguage(ViewPageSimple);
