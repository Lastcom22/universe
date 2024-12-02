import React, { type ReactElement } from 'react';
import { type GetServerSidePropsContext } from 'next';
import { get } from '@vercel/edge-config';

import { GUARDS, LAYOUT } from '@/constants';
import Layout from '@/layout';
import { getUserLocaleMessages } from '@/utils/messages';
import { env } from '@/env.mjs';
import { type EdgeConfig } from '@/types/edge_config';
import ArchiveItemForm from '@/components/admin/cms/pages/pageRepository/items/archive/ArchiveItemForm';
import Admin from '../..';

const AddItemsArchive = ({ id }: { id: string }) => {
  return <ArchiveItemForm mode="create" idPage={id} />;
};

export default AddItemsArchive;
AddItemsArchive.messages = ['AdminCms', ...Admin.messages, ...Layout.messages];
AddItemsArchive.getLayout = function getLayout(page: ReactElement) {
  return (
    <Layout namePage="addItem" variant={LAYOUT.cms} guard={GUARDS.CMS}>
      {page}
    </Layout>
  );
};

export async function getServerSideProps(context: GetServerSidePropsContext) {
  const messages = await getUserLocaleMessages(context, AddItemsArchive.messages);
  const { id } = context.query;
  const setting = (await get(env.NEXT_PUBLIC_CONFIG_CLIENT)) as EdgeConfig;

  const repositoryActive = setting.cms.repositorios === 'true';

  if (!repositoryActive) {
    return {
      redirect: {
        permanent: false,
        destination: '/404'
      }
    };
  }

  return {
    props: {
      messages,
      setting,
      id
    }
  };
}
