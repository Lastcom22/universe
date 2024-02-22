import { GUARDS, LAYOUT } from '@/constants';
import Layout from '@/layout';
import { getUserLocaleMessages } from '@/utils/messages';
import { type GetServerSidePropsContext } from 'next';
import React, { type ReactElement } from 'react';
import Admin from '../..';
import PageCollection from '@/components/admin/cms/pageCollection';
import { get } from '@vercel/edge-config';
import { env } from '@/env.mjs';

const CreatePage = () => {
  return <PageCollection />
};

export default CreatePage;
CreatePage.messages = ['AdminCms', ...Admin.messages, ...Layout.messages];
CreatePage.getLayout = function getLayout(page: ReactElement) {
  return <Layout variant={LAYOUT.cms} guard={GUARDS.CMS}>{page}</Layout>;
};

export async function getServerSideProps(context: GetServerSidePropsContext) {
  const messages = await getUserLocaleMessages(context, CreatePage.messages);
  const setting = await get(env.NEXT_PUBLIC_CONFIG_CLIENT);
  
  return {
    props: {
      messages,
      setting
    }
  };
}