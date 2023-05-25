/* eslint-disable @typescript-eslint/no-unsafe-assignment */
import { lazy, useEffect, useMemo, useState, type ReactElement } from 'react';
import { useRouter } from 'next/router';
import { getLogger } from '@/utils/logging/logUtils';
import { api } from '@/utils/api';
import { router } from '@trpc/server';
import Loader from '../ui-component/Loader';
import withLanguage from '@/hof/withLanguage';
import type { PageToWidget, Prisma, Widget } from '@prisma/client';
import {type ContestContent } from '@/components/ui-component/Widgets/Contests';
import { type FeaturedContent } from '@/components/ui-component/Widgets/FeaturedIdeas';

const SlideVideo = lazy(() => import('@/components/ui-component/Widgets/SlideVideo'));
const HTMLWidget = lazy(() => import('@/components/ui-component/Widgets/HTMLWidget'));
const LastIdeas = lazy(() => import('@/components/ui-component/Widgets/LastIdeas'));
const Contest = lazy(() => import('@/components/ui-component/Widgets/Contests'));
const FeaturedIdeas = lazy(() => import('@/components/ui-component/Widgets/FeaturedIdeas'));

export interface WidgetType {
  type: string;
  content: Prisma.JsonValue;
  position: number;
  widgetId: string;
  pageId: string
}

const instanciateWidget = (widget: WidgetType, config: { getLanguageId: () => string }) => {
  const widgets = new Map<string, ReactElement>([
    ['lastIdeas', <LastIdeas key={'lastIdeas'} widget={widget} />],
    ['slideVideo', <SlideVideo key={'slideVideo'} widget={widget} />],
    ['HTML', <HTMLWidget key={'HTMLWidget'} widget={widget} />],
    ['contests', <Contest key={'contests'} widget={widget as WidgetType & {content: ContestContent}} config={config} />],
    ['spotlight', <FeaturedIdeas key={'contests'} widget={widget as WidgetType & {content: FeaturedContent}} />]
  ]);
  return widgets.get(widget.type) ?? null;
};

function Widgets({ getLanguageId }: { getLanguageId: () => string }) {
  const logger = useMemo(() => getLogger('widgets'), []);
  const route = useRouter();
  const [widgetEntries, setWidgetEntries] = useState<WidgetType[]>([]);

  const { data, isLoading } = api.pages.getByPath.useQuery({
    path: route.basePath.length ? route.basePath : '/'
  });

  useEffect(() => {
    if (data) {      
      setWidgetEntries(
        data.widgets
          .map((w: PageToWidget & {widget: Widget}) => ({
            content: w.content,
            type: w.widget.label ?? "",
            position: w.position,
            widgetId: w.widgetId,
            pageId: w.pageId
          }))
          .sort((a, b) => a.position - b.position)
      );
    }
  }, [data]);

  if (isLoading) return <Loader />;
  return <div className="mx-auto w-full max-w-6xl">{widgetEntries.map((widget) => instanciateWidget(widget, { getLanguageId }))}</div>;
}

export default withLanguage(Widgets);
