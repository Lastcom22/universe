/* eslint-disable @typescript-eslint/no-misused-promises */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
import { type ReactElement } from 'react';
import { GUARDS, LAYOUT } from '@/constants';
import Layout from '@/layout';
import { prisma } from '@/server/db';
import { getUserLocaleMessages } from '@/utils/messages';
import { type GetServerSidePropsContext } from 'next';
import Admin from '../..';
import type { Category } from '@prisma/client';
import AdminViewCategory from '@/components/admin/categories/view';

function Page({ category }: { category: Category }) {
  return <AdminViewCategory category={category} />;
}

Page.getLayout = function getLayout(page: ReactElement) {
  return (
    <Layout variant={LAYOUT.cms} guard={GUARDS.BACKOFFICE}>
      {page}
    </Layout>
  );
};

Page.messages = ['AdminCategories', ...Admin.messages, ...Layout.messages];
export default Page;

export async function getServerSideProps(context: GetServerSidePropsContext) {
  const messages = await getUserLocaleMessages(context, Page.messages);

  const { id } = context.query;

  const category = await prisma.category.findUnique({
    where: {
      id: id as string
    }
  });

  if (!category) {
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
      category: {
        ...category,
        createdAt: category.createdAt.getTime()
      }
    }
  };
}
