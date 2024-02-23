import { GUARDS, LAYOUT } from '@/constants';
import Layout from '@/layout';
import { getUserLocaleMessages } from '@/utils/messages';
import { type GetServerSidePropsContext } from 'next';
import React, { type ReactElement } from 'react';
import Admin from '../..';
import Create from '@/components/admin/cms/pageCollection/AddItems/ItemLink/Create';
import { env } from '@/env.mjs';
import { get } from '@vercel/edge-config';


const AddItemsLink = ({id}: {id: string}) => {
  return <Create idPage={id}/>
};

export default AddItemsLink;
AddItemsLink.messages = ['AdminCms', ...Admin.messages, ...Layout.messages];
AddItemsLink.getLayout = function getLayout(page: ReactElement) {
  return <Layout variant={LAYOUT.cms} guard={GUARDS.CMS}>{page}</Layout>;
};

export async function getServerSideProps(context: GetServerSidePropsContext) {
  const messages = await getUserLocaleMessages(context, AddItemsLink.messages);
  const setting = await get(env.NEXT_PUBLIC_CONFIG_CLIENT);
  const { id } = context.query;

  return {
    props: {
      messages,
      setting,
      id
    }
  };
}