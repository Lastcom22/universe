import { GUARDS, LAYOUT } from '@/constants';
import Layout from '@/layout';
import { prisma } from '@/server/db';
import { getUserLocaleMessages } from '@/utils/messages';
import type { Language, PageCollectionItemAttachment, PageItemToTranslation, PagesCollectionItems } from '@prisma/client';
import { type GetServerSidePropsContext } from 'next';
import React, { type ReactElement } from 'react';
import Admin from '../../';
import UpdateItemArchive from '@/components/admin/cms/pageCollection/AddItems/ItemArchive/UpdateItem';
import UpdateItemModal from '@/components/admin/cms/pageCollection/AddItems/ItemModal/UpdateItem';
import UpdateItemLink from '@/components/admin/cms/pageCollection/AddItems/ItemLink/UpdateItem';
import UpdateItemArticle from '@/components/admin/cms/pageCollection/AddItems/ItemArticle/UpdateItem';
import UpdateItemVideo from '@/components/admin/cms/pageCollection/AddItems/ItemVideo/UpdateItem';
import { env } from '@/env.mjs';
import { get } from '@vercel/edge-config';
import DateTimeFormat from '@/utils/dates/DateTimeFormat';
import { type EdgeConfig } from '@/types/edge_config';

const UpdatePage = ({
  items
}: {
  items: PagesCollectionItems & {
    translations: (PageItemToTranslation & { language: Language })[];
    attachments: PageCollectionItemAttachment;
  };
}) => {
  return (
    <>
      {items.type === 'ARCHIVE' && <UpdateItemArchive item={items} />}
      {items.type === 'MODAL' && <UpdateItemModal item={items} />}
      {items.type === 'ARTICLE' && <UpdateItemArticle item={items} />}
      {items.type === 'LINK' && <UpdateItemLink item={items} />}
      {items.type === 'VIDEO' && <UpdateItemVideo item={items} />}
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
