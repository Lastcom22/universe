import React, { type ReactElement } from 'react'
import { type GetServerSidePropsContext } from 'next';
import { get } from '@vercel/edge-config';

import { GUARDS, LAYOUT } from '@/constants';
import Layout from '@/layout';
import Admin from '@/pages/admin';
import { getUserLocaleMessages } from '@/utils/messages';
import { env } from '@/env.mjs';
import CategoryRepositoryForm from '@/components/admin/cms/pages/pageRepository/category/CategoryRepositoryForm';

const CreatePage = ({ pageId }: { pageId: string }) => {
  return <CategoryRepositoryForm mode='create' pageId={pageId} />;
};

export default CreatePage;
CreatePage.messages = ['AdminCms', ...Admin.messages, ...Layout.messages];
CreatePage.getLayout = function getLayout(page: ReactElement) {
  return (
    <Layout namePage="category" variant={LAYOUT.cms} guard={GUARDS.CMS}>
      {page}
    </Layout>
  );
};
export async function getServerSideProps(context: GetServerSidePropsContext) {
  const messages = await getUserLocaleMessages(context, CreatePage.messages);
  const setting = await get(env.NEXT_PUBLIC_CONFIG_CLIENT);

  const { id } = context.query;

  return {
    props: {
      messages,
      pageId: id,
      setting
    }
  };
}
