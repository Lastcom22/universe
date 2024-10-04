import { GUARDS, LAYOUT } from '@/constants';
import Layout from '@/layout';
import { getUserLocaleMessages } from '@/utils/messages';
import { type GetServerSidePropsContext } from 'next';
import React, { type ReactElement } from 'react';
import Admin from '../..';
import ItemsInfoRepository from '@/components/ui-component/Admin/CMS/View/itemsRepository/itemInfo';
import { env } from '@/env.mjs';
import { get } from '@vercel/edge-config';
import { type EdgeConfig } from '@/types/edge_config';

const ViewItemRepository = ({ id }: { id: string }) => {
  return (
    <>
      <ItemsInfoRepository id={id} />
    </>
  );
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
