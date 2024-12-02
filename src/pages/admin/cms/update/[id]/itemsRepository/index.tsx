import React, { type ReactElement } from 'react';
import { type GetServerSidePropsContext } from 'next';
import type {
  Language,
  PageCollectionItemAttachment,
  PageItemToTranslation,
  PageRepositoryCategory,
  PageRepositoryItem,
  PageRepositoryItemCategory,
  tagsItems
} from '@prisma/client';

import { GUARDS, LAYOUT } from '@/constants';
import Layout from '@/layout';
import { prisma } from '@/server/db';
import { getUserLocaleMessages } from '@/utils/messages';
import { env } from '@/env.mjs';
import { get } from '@vercel/edge-config';
import DateTimeFormat from '@/utils/dates/DateTimeFormat';
import { type EdgeConfig } from '@/types/edge_config';
import LinkItemForm from '@/components/admin/cms/pages/pageRepository/items/link/LinkItemForm';
import ArchiveItemForm from '@/components/admin/cms/pages/pageRepository/items/archive/ArchiveItemForm';
import Admin from '../../..';

export type ItemsRepositoryFull =  PageRepositoryItem & {
  translations: (PageItemToTranslation & { language: Language })[];
  attachments: PageCollectionItemAttachment;
  categories: PageRepositoryItemCategory & { category: PageRepositoryCategory }[];
  tags: tagsItems[];
};

const UpdatePage = ({
  items
}: {
  items: ItemsRepositoryFull;
}) => {
  return (
    <>
      {items.type === 'ATTACHMENT' && <ArchiveItemForm mode='edit' item={items} />}
      {items.type === 'LINK' && <LinkItemForm mode='edit' item={items} />}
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

  const repositoryActive = setting.cms.repositorios === 'true';

  if (!repositoryActive) {
    return {
      redirect: {
        permanent: false,
        destination: '/404'
      }
    };
  }

  const items = await prisma.pageRepositoryItem.findUniqueOrThrow({
    where: {
      id: id as string
    },
    include: {
      attachments: true,
      tags: true,
      categories: {
        include: {
          category: {
            include: {
              translations: {
                include: {
                  lang: true
                }
              }
            }
          }
        }
      },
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
    })),
    categories: items.categories.map((cat) => ({
      ...cat,
      category: {
        ...cat.category,
        createdAt: DateTimeFormat(cat.category.createdAt),
        updatedAt: DateTimeFormat(cat.category.updatedAt)
      }
    }))
  };

  return {
    props: {
      messages,
      setting,
      id,
      items: formattedItems
    }
  };
}
