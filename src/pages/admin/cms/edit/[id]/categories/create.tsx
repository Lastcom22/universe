import { GUARDS, LAYOUT } from '@/constants';
import Layout from '@/layout';
import Admin from '@/pages/admin';
import { getUserLocaleMessages } from '@/utils/messages';
import { type GetServerSidePropsContext } from 'next';
import CreateCategory from '@/components/admin/cms/pageRepository/category';
import CreateRepositoryItem from '../repository/[item]';
import React, { type ReactElement } from 'react';

const CreatePage = ({ pageId }: { pageId: string }) => {
  console.log(pageId)
  return <CreateCategory pageId={pageId} />;
};

export default CreatePage;
CreatePage.messages = ['AdminCms', ...Admin.messages, ...Layout.messages];
CreatePage.getLayout = function getLayout(page: ReactElement) {
  return (
    <Layout variant={LAYOUT.cms} guard={GUARDS.CMS}>
      {page}
    </Layout>
  );
};
export async function getServerSideProps(context: GetServerSidePropsContext) {
  const messages = await getUserLocaleMessages(context, CreateRepositoryItem.messages);

  const { id } = context.query;

  return {
    props: {
      messages,
      pageId: id
    }
  };
}
