/* eslint-disable @typescript-eslint/no-unsafe-assignment */
import { lazy, useEffect, useState, type ReactElement } from 'react';
import { useRouter } from 'next/router';
import { getLogger } from '@/utils/logging/logUtils';

const SlideVideo = lazy(() => import('../ui-component/SlideVideo'));

const instanciateWidget = (widgetName: string) => {
  const widgets = new Map<string, ReactElement>([['slideVideo', <SlideVideo key={'slideVideo'} />]]);
  return widgets.get(widgetName) ?? null;
};

function Widgets() {
  const logger = getLogger('widgets');
  const route = useRouter();
  const [widgetEntries, setWidgetEntries] = useState<{ [path: string]: string[] }>({});

  useEffect(() => {
    fetch('/api/widgets')
      .then((res) => res.json())
      .then((widgets: { [path: string]: string[] }) => setWidgetEntries(widgets))
      .catch((err) => logger.error(err));
  }, [logger]);

  const widgetList = new Map<string, string[]>(Object.entries(widgetEntries));
  const widgets = widgetList.get(route.pathname) ?? [];

  return <div className="py-4 ">{widgets.map((widget) => instanciateWidget(widget))}</div>;
}

export default Widgets;
