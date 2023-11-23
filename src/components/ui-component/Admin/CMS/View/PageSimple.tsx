import React from 'react';
import parse from 'html-react-parser';
import type {
  Language,
  Page,
  PageItemCollectionToTranslation,
  PagesCollectionItems,
  PageCollectionItemAttachment,
  pageToLanguage,
  Prisma,
  PageToWidget,
  Widget

} from '@prisma/client';
import Image from 'next/image';
import withLanguage, { type WithLanguageProps } from '@/hof/withLanguage';
import { Divider } from '@mui/material';
import { useEffect, useState } from 'react';
import { api } from '@/utils/api';
import Loader from '@/components/ui-component/Loader';
import { instanciateWidget } from '@/components/widgets';

type CollectionItemFull = PagesCollectionItems & {
  attachments: PageCollectionItemAttachment[];
  translations: (PageItemCollectionToTranslation & { lang: Language })[];
};

export type FullPage = Page & {
  pageInfo: pageToLanguage[];
  PagesCollectionItems: CollectionItemFull[];
};
interface WidgetType {
  type: string;
  content: Prisma.JsonValue;
  position: number;
  widgetId: string;
  pageId: string;
}


const ViewPageSimple = ({ page, slug, getLanguageId }: { page: FullPage, slug: string } & WithLanguageProps) => {
  const languageId = getLanguageId();

  const info = page.pageInfo.find((x) => x.languageId === languageId) ?? page.pageInfo[0];

  const [widgetEntries, setWidgetEntries] = useState<WidgetType[]>([]);

  const { data, isLoading } = api.pages.getByPath.useQuery({
    path: slug ?? '/'
  });

  useEffect(() => {
    if (data) {
      setWidgetEntries(() =>
        data.widgets
          .map((w: PageToWidget & { widget: Widget }) => ({
            content: w.content,
            type: w.widget.label ?? '',
            position: w.position,
            widgetId: w.widgetId,
            pageId: w.pageId
          }))
          .sort((a, b) => a.position - b.position)
      );
    }
  }, [data]);

  if (isLoading) return <Loader />;

  return (
    <div>
      <div className="p-4">
        <h2 className="mb-4 text-2xl font-bold"> {parse(info?.name ?? '')}</h2>
        <Divider className='my-6' />
        <Image src={page.image || '/assets/images/cms_page_default.png'} width={800} height={500} alt="Descripción de la imagen" className="mx-auto my-auto" />
      </div>
      <div className="mx-auto px-9">{parse(info?.description ?? '')}</div>
      <div className="mx-auto p-9 w-full max-w-6xl mt-16">{widgetEntries.map((widget) => instanciateWidget(widget, { getLanguageId }))}</div>
    </div>
  );
};

export default withLanguage(ViewPageSimple);
