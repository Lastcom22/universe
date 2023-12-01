/* eslint-disable @typescript-eslint/no-misused-promises */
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
import EditIcon from '@mui/icons-material/Edit';
import { IconButton } from '@mui/material';
import Image from 'next/image';
import withLanguage, { type WithLanguageProps } from '@/hof/withLanguage';
import { useEffect, useState } from 'react';
import { api } from '@/utils/api';
import withPermission, { type WithPermissionProps } from '@/hof/withPermission';
import Loader from '@/components/ui-component/Loader';
import { instanciateWidget } from '@/components/widgets';
import { useRouter } from 'next/router';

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

const ViewPageSimple = ({
  page,
  slug,
  getLanguageId,
  checkPermission
}: { page: FullPage; slug: string } & WithLanguageProps & WithPermissionProps) => {
  const languageId = getLanguageId();
  const router = useRouter();
  const isAllowed = checkPermission('create_page');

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
    <div className="p-2 shadow-md">
      {isAllowed && (
        <div className="mb-3 flex w-full justify-end">
          <IconButton
            className="h-9 w-9 rounded-full text-secondary shadow-md"
            aria-label="delete"
            size="small"
            onClick={() => router.push(`admin/cms/update/${page.id ?? ''}`).catch((err) => console.log(err))}
          >
            <EditIcon fontSize="inherit" />
          </IconButton>
        </div>
      )}
      <div className="h-300 flex items-center justify-center">
        {page.image && (
          <div className="max-w-full">
            <Image src={page.image ?? ''} width={700} height={100} alt="Descripción de la imagen" />
          </div>
        )}
      </div>
      <div className="mx-auto px-9">
        <div>
          <div className="mx-auto px-9">{parse(info?.description ?? '')}</div>
        </div>
      </div>
      <div className="mx-auto mt-16 w-full max-w-6xl p-9">
        {widgetEntries.map((widget) => instanciateWidget(widget, { getLanguageId }))}
      </div>
    </div>
  );
};

export default withPermission(withLanguage(ViewPageSimple));
