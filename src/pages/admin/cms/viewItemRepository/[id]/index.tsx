import React, { type ReactElement } from 'react';
import { type GetServerSidePropsContext } from 'next';
import { get } from '@vercel/edge-config';

import { GUARDS, LAYOUT } from '@/constants';
import Layout from '@/layout';
import { getUserLocaleMessages } from '@/utils/messages';
import { env } from '@/env.mjs';
import { type EdgeConfig } from '@/types/edge_config';
import ViewItemsRepository from '@/components/admin/cms/pages/pageRepository/items/view/ViewItemsRepository';
import Admin from '../..';

const ViewItemRepository = ({ id }: { id: string }) => {
  return <ViewItemsRepository id={id} />;
};

export default ViewItemRepository;
ViewItemRepository.messages = ['AdminCms', ...Admin.messages, ...Layout.messages];
ViewItemRepository.getLayout = function getLayout(page: ReactElement) {
  return (
    <Layout namePage="items" variant={LAYOUT.cms} guard={GUARDS.CMS}>
      {page}
    </Layout>
  );
};

export async function getServerSideProps(context: GetServerSidePropsContext) {
  const messages = await getUserLocaleMessages(context, ViewItemRepository.messages);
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

  return {
    props: {
      messages,
      setting,
      id
    }
  };
}
