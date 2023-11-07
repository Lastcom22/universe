import { GUARDS, LAYOUT } from '@/constants';
import Layout from '@/layout';
import { getUserLocaleMessages } from '@/utils/messages';
import { type GetServerSidePropsContext } from 'next';
import React, { type ReactElement } from 'react';
import Admin from '../..';
import Create from '@/components/admin/cms/pageCollection/AddItems/ItemArchive/Create';


const AddItemsArchive = ({id}: {id: string}) => {
  return <Create idPage={id}/>
};

export default AddItemsArchive;
AddItemsArchive.messages = ['AdminCms', ...Admin.messages, ...Layout.messages];
AddItemsArchive.getLayout = function getLayout(page: ReactElement) {
  return <Layout variant={LAYOUT.cms} guard={GUARDS.CMS}>{page}</Layout>;
};

export async function getServerSideProps(context: GetServerSidePropsContext) {
  const messages = await getUserLocaleMessages(context, AddItemsArchive.messages);
  const { id } = context.query;

  return {
    props: {
      messages,
      id
    }
  };
}