/* eslint-disable @typescript-eslint/no-unsafe-assignment */
import { lazy, useEffect, useMemo, useState, type ReactElement } from 'react';
import { useRouter } from 'next/router';
import { getLogger } from '@/utils/logging/logUtils';

const SlideVideo = lazy(() => import('@/components/ui-component/SlideVideo'));

interface WidgetType {
  type: string
}

const instanciateWidget = (widget: WidgetType) => {
  const widgets = new Map<string, ReactElement>([['slideVideo', <SlideVideo key={'slideVideo'} widget={widget as WidgetType & {title: {es:string, en:string}}} />]]);
  return widgets.get(widget.type) ?? null;
};

function Widgets() {
  const logger = useMemo(() => getLogger('widgets'), []);
  const route = useRouter();
  const [widgetEntries, setWidgetEntries] = useState<{ [path: string]: WidgetType[] }>({});

  useEffect(() => {
    fetch('/api/widgets')
      .then((res) => res.json())
      .then((widgets: { [path: string]: WidgetType[] }) => setWidgetEntries(widgets))
      .catch((err) => logger.error(err));
  }, [logger]);

  const widgetList = useMemo(() => new Map<string, WidgetType[]>(Object.entries(widgetEntries)), [widgetEntries]);
  const widgets = widgetList.get(route.pathname) ?? [];

  return <div className="py-4 ">{widgets.map((widget) => instanciateWidget(widget))}</div>;
}

export default Widgets;
