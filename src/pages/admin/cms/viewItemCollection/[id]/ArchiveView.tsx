import { GUARDS, LAYOUT } from '@/constants';
import Layout from '@/layout';
import { getUserLocaleMessages } from '@/utils/messages';
import { type GetServerSidePropsContext } from 'next';
import React, { type ReactElement } from 'react';
import Admin from '../..';
import ViewArchiveItem from '@/components/ui-component/Admin/CMS/View/itemsView/ArchveView';
import ItemsInfo from '@/components/ui-component/Admin/CMS/View/itemsView/ItemsInfo';
import { prisma } from '@/server/db';
import type{ PagesCollectionItems } from '@prisma/client';
import { env } from '@/env.mjs';
import { get } from '@vercel/edge-config';


const ViewItem = ({id, item}: {id: string, item: PagesCollectionItems}) => {

    return (
        <>
            {item.type === 'ARCHIVE' && <ViewArchiveItem id={id} />}
            {(item.type === 'VIDEO' || item.type === 'LINK' || item.type === 'ARTICLE' || item.type === 'MODAL') && <ItemsInfo id={id} />}
        </>
      );
};

export default ViewItem;
ViewItem.messages = ['AdminCms', ...Admin.messages, ...Layout.messages];
ViewItem.getLayout = function getLayout(page: ReactElement) {
  return <Layout variant={LAYOUT.cms} guard={GUARDS.CMS}>{page}</Layout>;
};


export async function getServerSideProps(context: GetServerSidePropsContext) {
  const messages = await getUserLocaleMessages(context, ViewItem.messages);
  const setting = await get(env.NEXT_PUBLIC_CONFIG_CLIENT);
  const { id } = context.query;

  const item = await prisma.pagesCollectionItems.findUniqueOrThrow({
    where: {
        id: id as string
      },
  })

  const formatter = new Intl.DateTimeFormat('es-ES', { dateStyle: 'long', timeStyle: 'medium' });
  const formattedPage = {
    ...item,
    createdAt: formatter.format(item?.createdAt),
    updatedAt: formatter.format(item?.updatedAt)
  }

  return {
    props: {
      messages,
      setting,
      item: formattedPage,
      id
    }
  };
}