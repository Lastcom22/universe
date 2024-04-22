/* eslint-disable @typescript-eslint/no-unsafe-assignment */
import { lazy, useEffect, useState, type ReactElement } from 'react';
import { api } from '@/utils/api';
import Loader from '../ui-component/Loader';
import withLanguage from '@/hof/withLanguage';
import type { PageToWidget, Prisma, Widget } from '@prisma/client';
import { type ContestContent } from '@/components/ui-component/Widgets/Contests';
import { type FeaturedContent } from '@/components/ui-component/Widgets/FeaturedIdeas';
import {type EdgeConfig } from '@/types/edge_config';

const HtmlFullWidthWidget = lazy(() => import('@/components/ui-component/Widgets/HtmlFullWidth'));
const SlideVideo = lazy(() => import('@/components/ui-component/Widgets/SlideVideo'));
const HTMLWidget = lazy(() => import('@/components/ui-component/Widgets/HTMLWidget'));
const Counter = lazy(() => import('@/components/ui-component/Widgets/Counters'));
const IdeaImplantadaWidget = lazy(() => import('@/components/ui-component/Widgets/IdeaImplantada'));
const RankingWidget = lazy(() => import('@/components/ui-component/Widgets/Ranking'));
const Carrousel = lazy(() => import('@/components/ui-component/Widgets/Carrousel'));
const CardWidget = lazy(() => import('@/components/ui-component/Widgets/Card'));
const LastIdeas = lazy(() => import('@/components/ui-component/Widgets/LastIdeas'));
const Contest = lazy(() => import('@/components/ui-component/Widgets/Contests'));
const FeaturedIdeas = lazy(() => import('@/components/ui-component/Widgets/FeaturedIdeas'));

export interface WidgetType {
  type: string;
  content: Prisma.JsonValue;
  position: number;
  widgetId: string;
  pageId: string;
}

 const instanciateWidget = (widget: WidgetType, settings: EdgeConfig, config: { getLanguageId: () => string }) => {
  const widgets = new Map<string, ReactElement>([
    ['lastIdeas', <LastIdeas key={`lastIdeas-${widget.widgetId}`} widget={widget} settings={settings}  />],
    ['slideVideo', <SlideVideo key={`slideVideo-${widget.widgetId}`} widget={widget} />],
    ['HTML', <HTMLWidget key={`HTMLWidget-${widget.widgetId}`} widget={widget} />],
    ['htmlfullwidth', <HtmlFullWidthWidget key={`HTMLWidgetFullWidth-${widget.widgetId}`} widget={widget} />],
    ['Contadores', <Counter key={`ContadoresWidget-${widget.widgetId}`} />],
    ['Ranking', <RankingWidget key={`RankingWidget-${widget.widgetId}`} widget={widget} settings={settings} />],
    ['Carrousel', <Carrousel key={`RankingWidget-${widget.widgetId}`} widget={widget}/>],
    ['ideaimplantada', <IdeaImplantadaWidget key={`IdeaImplantadaWidget-${widget.widgetId}`} settings={settings} />],
    [
      'contests',
      <Contest key={`contests-${widget.widgetId}`} widget={widget as WidgetType & { content: ContestContent }} config={config} />
    ],
    ['cards', <CardWidget key={`RankingWidget-${widget.widgetId}`} widget={widget}/>],
    ['spotlight', <FeaturedIdeas key={`featured-${widget.widgetId}`} widget={widget as WidgetType & { content: FeaturedContent }} setting={settings} />]
  ]);

  return widgets.get(widget.type) ?? null;
};

function Widgets({ getLanguageId, slug, settings }: { getLanguageId: () => string; slug?: string; settings: EdgeConfig }) {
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
  return <div className={`${slug === undefined ? 'my-36': ''} mx-auto w-full max-w-6xl sm:p-2 md:p-4 lg:p-0`}>{widgetEntries.map((widget) => instanciateWidget(widget, settings, { getLanguageId }))}</div>;
}

export default withLanguage(Widgets);
