/* eslint-disable @typescript-eslint/no-unsafe-assignment */
import { lazy, useEffect, useMemo, useState, type ReactElement } from 'react';
import { useRouter } from 'next/router';
import { getLogger } from '@/utils/logging/logUtils';
import { api } from '@/utils/api';
import { router } from '@trpc/server';
import Loader from '../ui-component/Loader';

const SlideVideo = lazy(() => import('@/components/ui-component/Widgets/SlideVideo'));
const HTMLWidget = lazy(() => import('@/components/ui-component/Widgets/HTMLWidget'));
const LastIdeas = lazy(() => import('@/components/ui-component/Widgets/LastIdeas'));
const Contest = lazy(() => import('@/components/ui-component/Widgets/Contests'));
const FeaturedIdeas = lazy(() => import('@/components/ui-component/Widgets/FeaturedIdeas'));

interface WidgetType {
  type: string;
  content: any;
  position: number;
  widgetId: string;
}

const instanciateWidget = (widget: WidgetType, local: string) => {
  const widgets = new Map<string, ReactElement>([
    ['lastIdeas', <LastIdeas key={'lastIdeas'} widget={widget} />],
    ['slideVideo', <SlideVideo key={'slideVideo'} widget={widget} />],
    ['HTML', <HTMLWidget key={'HTMLWidget'} widget={widget} />],
    ['contests', <Contest key={'contests'} widget={widget} />],
    ['spotlight', <FeaturedIdeas key={'contests'} widget={widget} />]
  ]);
  return widgets.get(widget.type) ?? null;
};

function Widgets() {
  const logger = useMemo(() => getLogger('widgets'), []);
  const route = useRouter();
  const [widgetEntries, setWidgetEntries] = useState<WidgetType[]>([]);

  const { data, isLoading } = api.pages.getAll.useQuery({
    path: route.basePath.length ? route.basePath : '/',
  });

  useEffect(() => {
    if (data && data.length) {
      setWidgetEntries(
        data[0].widgets.map((w) => ({
          content: w.content,
          type: w.widget.label,
          position: w.position,
          widgetId: w.widgetId
        })).sort((a, b) => a.position - b.position)
      );
    }
  }, [data]);

  if (isLoading) return <Loader />
  return <div className="w-full max-w-6xl mx-auto">{widgetEntries.map((widget) => instanciateWidget(widget))}</div>;
}

export default Widgets;
