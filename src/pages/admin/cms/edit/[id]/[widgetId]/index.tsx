/* eslint-disable @typescript-eslint/no-non-null-assertion */
import 'react-quill/dist/quill.snow.css';
import { GUARDS, LAYOUT } from '@/constants';
import Layout from '@/layout';
import { prisma } from '@/server/db';
import { api } from '@/utils/api';
import { getUserLocaleMessages } from '@/utils/messages';
import type { Language, PageToWidget, Prisma, Widget } from '@prisma/client';
import { type GetServerSidePropsContext } from 'next';
import { useRouter } from 'next/router';
import React, { type ReactNode, type ReactElement, useState } from 'react';
import Admin from '../../../';
import type { AutocompleteInput } from '@/components/ui-component/AutocompleteWithTitle';
import type { HTMLContent } from '@/components/ui-component/Admin/Widgets/HTMLWidget';
import type { SlideVideoContent } from '@/components/ui-component/Admin/Widgets/SlideVideoWidget';
import { Button, Checkbox, FormControlLabel } from '@mui/material';
import type { RankingContent } from '@/components/ui-component/Admin/Widgets/RankingUsers';
import RankingUsersWidget from '@/components/ui-component/Admin/Widgets/RankingUsers';
import { useTranslations } from 'next-intl';
import HTMLWidget from '@/components/ui-component/Admin/Widgets/HTMLWidget';
import SlideVideoWidget from '@/components/ui-component/Admin/Widgets/SlideVideoWidget';
import ContestsWidget, { type dataContestWidget } from '@/components/ui-component/Admin/Widgets/ContestsWidget';
import SpotlightWidget from '@/components/ui-component/Admin/Widgets/SpotlightWidget';
import HtmlFullWidthWidget from '@/components/ui-component/Admin/Widgets/HtmlFullWidth';
import CarrouselViewItems, { type contentCarrousel } from '@/components/ui-component/Admin/CMS/Carrousel/View';
import { type contentTypeCardWidget } from '@/components/ui-component/Admin/CMS/CardWidget/view';
import CardWidgetViewItem from '@/components/ui-component/Admin/CMS/CardWidget/view';
import { get } from '@vercel/edge-config';
import { env } from '@/env.mjs';
import { type EdgeConfig } from '@/types/edge_config';

const EditPage = ({
  setting,
  pageToWidget,
  widget,
  langs
}: {
  setting: EdgeConfig;
  pageToWidget: string;
  widget: PageToWidget & { widget: Widget };
  langs: Language[];
}) => {
  const t = useTranslations('AdminCms');
  const router = useRouter();

  const [visible, setVisible] = useState(widget.visible);

  const [data, setData] = useState(widget.content);
  const update = api.pages.updateWidget.useMutation();

  const getWidgetEditor = (
    widget: PageToWidget & { widget: Widget },
    { updateFn }: { updateFn: (content: Prisma.JsonValue) => void }
  ): ReactNode => {
    const options: { [key: string]: ReactNode } = {
      slideVideo: <SlideVideoWidget content={widget.content as SlideVideoContent} langs={langs} updateFn={updateFn} />,
      spotlight: <SpotlightWidget setting={setting} content={widget.content as { ids: AutocompleteInput[] }} updateFn={updateFn} />,
      contests: <ContestsWidget content={widget.content as dataContestWidget} updateFn={updateFn} />,
      HTML: <HTMLWidget content={widget.content as HTMLContent} langs={langs} updateFn={updateFn} />,
      htmlfullwidth: <HtmlFullWidthWidget content={widget.content as HTMLContent} langs={langs} updateFn={updateFn} />,
      Ranking: <RankingUsersWidget content={widget.content as RankingContent} langs={langs} updateFn={updateFn} />,
      Carrousel: <CarrouselViewItems widget={widget as PageToWidget} content={widget.content as { ids: contentCarrousel[] }} />,
      cards: <CardWidgetViewItem widget={widget as PageToWidget} content={widget.content as { ids: contentTypeCardWidget[] }} />
    };
    return options.hasOwnProperty(widget.widget.label ?? '') ? (options[widget.widget.label ?? '']! as ReactNode) : null;
  };

  const updateFn = (content: Prisma.JsonValue) => {
    setData(content);
  };
  const doUpdate = () => {
    update
      .mutateAsync({
        id: pageToWidget,
        content: data,
        visible
      })
      .then(() => {
        router.back();
      })
      .catch((err) => {
        console.error(err);
      });
  };
  return (
    <>
      <div className="h-full min-h-fit w-full bg-white p-6">
        {getWidgetEditor(widget, { updateFn })}
        {widget.widget.label !== 'Carrousel' && widget.widget.label !== 'cards' && (
          <section className="flex items-end gap-3">
            <FormControlLabel
              className="mt-4"
              control={<Checkbox checked={visible} />}
              label={'Visible'}
              onChange={(e: React.ChangeEvent<unknown>, checked: boolean) => setVisible(checked)}
            />
            <Button
              className="border border-solid border-blue-500"
              onClick={() => {
                doUpdate();
              }}
            >
              {t('update_btn')}
            </Button>
          </section>
        )}
      </div>
    </>
  );
};

export default EditPage;
EditPage.messages = ['AdminCms', 'AdminConfig', 'IdeaComponent', ...Admin.messages, ...Layout.messages];
EditPage.getLayout = function getLayout(page: ReactElement) {
  return (
    <Layout namePage="widgets" variant={LAYOUT.cms} guard={GUARDS.CMS}>
      {page}
    </Layout>
  );
};

export async function getServerSideProps(context: GetServerSidePropsContext) {
  const messages = await getUserLocaleMessages(context, EditPage.messages);
  const setting = await get(env.NEXT_PUBLIC_CONFIG_CLIENT);

  const { id, widgetId } = context.query;

  const page = await prisma.page.findUniqueOrThrow({
    where: {
      id: id as string
    },
    include: {
      pageInfo: {
        include: {
          language: true
        }
      },
      widgets: {
        where: {
          id: widgetId as string
        },
        include: {
          widget: true
        }
      }
    }
  });

  const langs = await prisma.language.findMany({
    where: {
      active: true
    }
  });

  return {
    props: {
      messages,
      setting,
      langs,
      widget: page.widgets.find((w) => w.id === widgetId) ?? { content: '' },
      pageToWidget: page.widgets.find((w) => w.id === widgetId)?.id ?? ''
    }
  };
}
