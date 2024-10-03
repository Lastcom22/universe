import { GUARDS, LAYOUT } from '@/constants';
import Layout from '@/layout';
import Admin from '@/pages/admin';
import { getUserLocaleMessages } from '@/utils/messages';
import { type GetServerSidePropsContext } from 'next';
import CreateCategory from '@/components/admin/cms/pageRepository/category';
import React, { type ReactElement } from 'react';
import { get } from '@vercel/edge-config';
import { env } from '@/env.mjs';

const CreatePage = ({ pageId }: { pageId: string }) => {
  return <CreateCategory pageId={pageId} />;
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
