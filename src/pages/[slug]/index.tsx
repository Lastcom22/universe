import Button from '@/components/ui-component/Button';
import ModalConfirmationDelete from '@/components/ui-component/ModalConfirmationDelete';
import SelectWithTitle from '@/components/ui-component/SelectWithTitle';
import Widgets from '@/components/widgets';
import { LAYOUT } from '@/constants';
import useLocalizeOrDefault from '@/hooks/useLocalizeOrDefault';
import Layout from '@/layout';
import { prisma } from '@/server/db';
import { api } from '@/utils/api';
import { getUserLocaleMessages } from '@/utils/messages';
import { Box, Dialog, DialogActions, DialogContent, DialogTitle, Modal } from '@mui/material';
import { DataGridPremium, GridActionsCellItem, type GridColDef } from '@mui/x-data-grid-premium';
import type {
  Language,
  Page,
  PageItemToTranslation,
  PageRepositoryItem,
  PageRepositoryItemAttachment,
  PageToWidget,
  Widget
} from '@prisma/client';
import { type GetServerSidePropsContext } from 'next';
import { useLocale, useTranslations } from 'next-intl';
import React, { useState, type ReactElement } from 'react';

type RepositoryItemFull = PageRepositoryItem & {
  attachments: PageRepositoryItemAttachment[];
  translations: (PageItemToTranslation & { lang: Language })[];
};

type FullPage = Page & {
  widgets: (PageToWidget & { widget: Widget })[];
  repositoryItems: RepositoryItemFull[];
};

const RepositoryItemView = ({ item }: { item: RepositoryItemFull }) => {
  const getLocalized = useLocalizeOrDefault()

  const tranlsation = getLocalized(item)
  return (
    <div className="">
      <div>{item.image && <img src={item.image} alt={translation?.title} />}</div>
      <div>{item.type}</div>
    </div>
  );
};

const RepositoryView = ({ page }: { page: FullPage }) => {
  return (
    <div className="flex gap-5">
      {page.repositoryItems.map((item) => (
        <RepositoryItemView item={item} key={item.id} />
      ))}
    </div>
  );
};

const CmsPage = ({ slug, page }: { slug: string; page: FullPage }) => {
  const t = useTranslations('');

  return (
    <>
      <Widgets slug={slug} />
      {page.type === 'REPOSITORY' && <RepositoryView page={page} />}
      {page.type === 'PAGE' && <Widgets slug={slug} />}
    </>
  );
};

export default CmsPage;

CmsPage.messages = [...Layout.messages];
CmsPage.getLayout = function getLayout(page: ReactElement) {
  return <Layout>{page}</Layout>;
};

export async function getServerSideProps(context: GetServerSidePropsContext) {
  const messages = await getUserLocaleMessages(context, CmsPage.messages);
  const { slug } = context.query;

  const page = await prisma.page.findFirstOrThrow({
    where: {
      path: slug as string
    },
    include: {
      widgets: {
        include: {
          widget: true
        }
      },
      repositoryItems: {
        include: {
          attachments: true,
          translations: {
            include: {
              lang: true
            }
          }
        }
      }
    }
  });

  return {
    props: {
      messages,
      slug,
      page: {
        ...page,
        createdAt: page.createdAt.getTime(),
        updatedAt: page.updatedAt.getTime(),
        repositoryItems: page.repositoryItems.map((it) => {
          return {
            ...it,
            createdAt: it.createdAt.getTime(),
            updatedAt: it.updatedAt.getTime(),
            attachments: it.attachments.map((at) => {
              return { ...at, createdAt: at.createdAt.getTime(), updatedAt: at.updatedAt.getTime() };
            })
          };
        })
      }
    }
  };
}
