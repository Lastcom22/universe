import Button from '@/components/ui-component/Button';
import InputText from '@/components/ui-component/InputText';
import 'react-quill/dist/quill.snow.css';
import { LAYOUT } from '@/constants';
import Layout from '@/layout';
import { prisma } from '@/server/db';
import { api } from '@/utils/api';
import { getUserLocaleMessages } from '@/utils/messages';
import { Box, InputLabel, Tab, Tabs, Typography } from '@mui/material';
import type { Language, Page, PageToWidget, Widget } from '@prisma/client';
import { type GetServerSidePropsContext } from 'next';
import { useTranslations } from 'next-intl';
import { useRouter } from 'next/router';
import React, { useEffect, useState, type ReactElement } from 'react';

import Admin from '../../../';
import dynamic from 'next/dynamic';

const SlideVideoWidget = dynamic(() => import('./SlideVideoWidget'));
const HTMLWidget = dynamic(() => import('./HTMLWidget'), { ssr: false });
const ContestsWidget = dynamic(() => import('./ContestsWidget'), { ssr: false });
const SpotlightWidget = dynamic(() => import('./SpotlightWidget'), { ssr: false });

const EditPage = ({
  id,
  widgetId,
  widget,
  langs
}: {
  id: string;
  widgetId: string;
  widget: PageToWidget & { widget: Widget };
  langs: Language[];
}) => {
  const t = useTranslations('AdminCms');
  const router = useRouter();
  const update = api.pages.updateWidget.useMutation();

  const getWidgetEditor = (widget: PageToWidget & { widget: Widget }) => {
    const options = {
      slideVideo: (
        <SlideVideoWidget
          content={widget.content}
          langs={langs}
          updateFn={(content) =>
            update
              .mutateAsync({
                id: id,
                widgetId: widgetId,
                content
              })
              .then(() => {
                router.back();
              })
              .catch((err) => {
                console.error(err);
              })
          }
        />
      ),
      spotlight: (
        <SpotlightWidget
          content={widget.content}
          updateFn={(content) =>
            update
              .mutateAsync({
                id: id,
                widgetId: widgetId,
                content
              })
              .then(() => {
                router.back();
              })
              .catch((err) => {
                console.error(err);
              })
          }
        />
      ),
      contests: (
        <ContestsWidget
          content={widget.content}
          updateFn={(content) =>
            update
              .mutateAsync({
                id: id,
                widgetId: widgetId,
                content
              })
              .then(() => {
                router.back();
              })
              .catch((err) => {
                console.error(err);
              })
          }
        />
      ),
      HTML: (
        <HTMLWidget
          content={widget.content}
          langs={langs}
          updateFn={(content) =>
            update
              .mutateAsync({
                id: id,
                widgetId: widgetId,
                content
              })
              .then(() => {
                router.back();
              })
              .catch((err) => {
                console.error(err);
              })
          }
        />
      )
    };
    return options.hasOwnProperty(widget.widget.label) ? options[widget.widget.label] : null;
  };
  return (
    <>
      <div className="h-full min-h-fit w-full bg-white" style={{ height: 800 }}>
        {getWidgetEditor(widget)}
      </div>
    </>
  );
};

export default EditPage;
EditPage.messages = ['AdminCms', ...Admin.messages, ...Layout.messages];
EditPage.getLayout = function getLayout(page: ReactElement) {
  return <Layout variant={LAYOUT.cms}>{page}</Layout>;
};

export async function getServerSideProps(context: GetServerSidePropsContext) {
  const messages = await getUserLocaleMessages(context, EditPage.messages);
  const { id, widgetId } = context.query;

  const page = await prisma.page.findUniqueOrThrow({
    where: {
      id: id
    },
    include: {
      widgets: {
        include: {
          widget: true
        }
      }
    }
  });

  const langs = await prisma.language.findMany();

  console.log(page);
  return {
    props: {
      messages,
      id,
      widgetId,
      langs,
      widget: page.widgets.find((w) => w.widgetId === widgetId)
    }
  };
}
