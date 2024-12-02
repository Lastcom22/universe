import React, { type ReactElement } from 'react';
import { type GetServerSidePropsContext } from 'next';
import { get } from '@vercel/edge-config';

import { GUARDS, LAYOUT } from '@/constants';
import Layout from '@/layout';
import { prisma } from '@/server/db';
import { getUserLocaleMessages } from '@/utils/messages';
import type { Language, PageCollectionItemAttachment, PageItemToTranslation, PagesCollectionItems } from '@prisma/client';
import { env } from '@/env.mjs';
import DateTimeFormat from '@/utils/dates/DateTimeFormat';
import { type EdgeConfig } from '@/types/edge_config';
import VideoItemForm from '@/components/admin/cms/pages/pageCollection/items/video/VideoItemForm';
import LinkItemForm from '@/components/admin/cms/pages/pageCollection/items/link/LinkItemForm';
import ModalItemForm from '@/components/admin/cms/pages/pageCollection/items/modal/ModalItemForm';
import ArticleItemForm from '@/components/admin/cms/pages/pageCollection/items/article/ArticleItemForm';
import ArchiveItemForm from '@/components/admin/cms/pages/pageCollection/items/archive/ArchiveItemForm';
import Admin from '../../';

export type ItemsCollectionFull = PagesCollectionItems & {
  translations: (PageItemToTranslation & { language: Language })[];
  attachments: PageCollectionItemAttachment;
};

const UpdatePage = ({
  items
}: {
  items: ItemsCollectionFull
}) => {
  return (
    <>
      {items.type === 'ARCHIVE' && <ArchiveItemForm mode='edit' item={items} />}
      {items.type === 'MODAL' && <ModalItemForm mode='edit' item={items} />}
      {items.type === 'ARTICLE' && <ArticleItemForm mode='edit' item={items} />}
      {items.type === 'LINK' && <LinkItemForm mode='edit' item={items} />}
      {items.type === 'VIDEO' && <VideoItemForm mode='edit' item={items} />}
    </>
  );
};

export default UpdatePage;

UpdatePage.messages = ['AdminCms', ...Admin.messages, ...Layout.messages];
UpdatePage.getLayout = function getLayout(page: ReactElement) {
  return (
    <Layout namePage="updateItems" variant={LAYOUT.cms} guard={GUARDS.CMS}>
      {page}
    </Layout>
  );
};

export async function getServerSideProps(context: GetServerSidePropsContext) {
  const messages = await getUserLocaleMessages(context, UpdatePage.messages);
  const setting = (await get(env.NEXT_PUBLIC_CONFIG_CLIENT)) as EdgeConfig;
  const { id } = context.query;

  const cmsDisabled = setting.cms.innovation_portal_level === 'false';

  if (cmsDisabled) {
    return {
      redirect: {
        permanent: false,
        destination: '/404'
      }
    };
  }

  const items = await prisma.pagesCollectionItems.findUniqueOrThrow({
    where: {
      id: id as string
    },
    include: {
      attachments: true,
      translations: {
        include: {
          lang: true
        }
      }
    }
  });

  const formattedItems = {
    ...items,

    createdAt: DateTimeFormat(items?.createdAt),
    updatedAt: DateTimeFormat(items.updatedAt),
    attachments: items.attachments.map((att) => ({
      ...att,
      createdAt: DateTimeFormat(att?.createdAt),
      updatedAt: DateTimeFormat(att?.updatedAt)
    }))
  };

  return {
    props: {
      messages,
      setting,
      items: formattedItems
    }
  };
}
