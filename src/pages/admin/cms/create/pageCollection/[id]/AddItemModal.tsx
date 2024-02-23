import { GUARDS, LAYOUT } from '@/constants';
import Layout from '@/layout';
import { getUserLocaleMessages } from '@/utils/messages';
import { type GetServerSidePropsContext } from 'next';
import React, { type ReactElement } from 'react';
import Admin from '../..';
import Create from '@/components/admin/cms/pageCollection/AddItems/ItemModal/Create';
import { env } from '@/env.mjs';
import { get } from '@vercel/edge-config';


const AddItemsModal = ({id}: {id: string}) => {
  return <Create idPage={id}/>
};

export default AddItemsModal;
AddItemsModal.messages = ['AdminCms', ...Admin.messages, ...Layout.messages];
AddItemsModal.getLayout = function getLayout(page: ReactElement) {
  return <Layout variant={LAYOUT.cms} guard={GUARDS.CMS}>{page}</Layout>;
};

export async function getServerSideProps(context: GetServerSidePropsContext) {
  const messages = await getUserLocaleMessages(context, AddItemsModal.messages);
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