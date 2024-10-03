import { GUARDS, LAYOUT } from '@/constants';
import Layout from '@/layout';
import { getUserLocaleMessages } from '@/utils/messages';
import { type GetServerSidePropsContext } from 'next';
import React, { type ReactElement } from 'react';
import Admin from '../..';
import CreatePageRepository from '@/components/admin/cms/pageRepository';
import { get } from '@vercel/edge-config';
import { env } from '@/env.mjs';
import { type EdgeConfig } from '@/types/edge_config';

const CreatePage = () => {
  return <CreatePageRepository />;
};

export default CreatePage;
CreatePage.messages = ['AdminCms', ...Admin.messages, ...Layout.messages];
CreatePage.getLayout = function getLayout(page: ReactElement) {
  return (
    <Layout namePage="createPage" variant={LAYOUT.cms} guard={GUARDS.CMS}>
      {page}
    </Layout>
  );
};

export async function getServerSideProps(context: GetServerSidePropsContext) {
  const messages = await getUserLocaleMessages(context, CreatePage.messages);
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
      setting
    }
  };
}
