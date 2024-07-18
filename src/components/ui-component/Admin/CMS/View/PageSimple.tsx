/* eslint-disable @next/next/no-img-element */
/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable @typescript-eslint/no-misused-promises */
import React, { useEffect } from 'react';
import type {
  Language,
  Page,
  PageItemCollectionToTranslation,
  PagesCollectionItems,
  PageCollectionItemAttachment,
  pageToLanguage,
} from '@prisma/client';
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

const ViewPageSimple = ({ page, settings, outBackground, slug, getLanguageId }: { page: FullPage; settings: EdgeConfig; slug: string; outBackground: boolean; } & WithLanguageProps) => {
  const languageId = getLanguageId();


  useEffect(() => {
    function toggleCollapse(event: Event) {
      const button = event.target as HTMLElement;
      const contentId = button.getAttribute('data-target');
      if (contentId) {
        const content = document.getElementById(contentId);
        if (content) {
          content.classList.toggle('hidden-content');
          content.classList.toggle('visible-content');
        }
      }
    }

    // Agregar event listeners a los botones
    const buttons = document.querySelectorAll('[data-toggle="collapse"]');
    buttons.forEach((button) => {
      button.addEventListener('click', toggleCollapse);
    });

    // Limpiar los event listeners cuando el componente se desmonta
    return () => {
      buttons.forEach((button) => {
        button.removeEventListener('click', toggleCollapse);
      });
    };
  }, []);

  const info = page.pageInfo.find((x) => x.languageId === languageId) ?? page.pageInfo[0];

  return (
    <div className={`${outBackground ? '' : 'p-2 shadow-md'}`}>
    <div className="flex items-center justify-center">
      {page.image && (
        <div className="w-full mb-10" style={{ height: '300px', position: 'relative' }}>
          <img 
            src={page.image ?? ''} 
            alt={page.title} 
            style={{ width: '100%', height: '100%', objectFit: 'cover' }}
          />
        </div>
      )}
    </div>
    <div className="mx-auto">
      <div>
        <div className="mx-auto quill-content">{ParceHtmlDOMPurify(info?.description ?? '')}</div>
      </div>
    </div>
    <div className="mx-auto w-full max-w-6xl p-9">
      <Widgets slug={slug} settings={settings} />
    </div>
  </div>
  );
};

export default withLanguage(ViewPageSimple);
