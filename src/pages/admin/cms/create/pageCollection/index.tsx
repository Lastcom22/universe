import React, { type ReactElement } from 'react';
import { type GetServerSidePropsContext } from 'next';
import { get } from '@vercel/edge-config';

import { GUARDS, LAYOUT } from '@/constants';
import Layout from '@/layout';
import { getUserLocaleMessages } from '@/utils/messages';
import { env } from '@/env.mjs';
import { type EdgeConfig } from '@/types/edge_config';
import PageCollectionForm from '@/components/admin/cms/pages/pageCollection/PageCollectionForm';
import Admin from '../..';

const CreatePage = () => {
  return <PageCollectionForm mode='create' />;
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
  const cmsDisabled = setting.cms.innovation_portal_level === 'false';

  if (cmsDisabled) {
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
