import { GUARDS, LAYOUT } from '@/constants';
import Layout from '@/layout';
import { getUserLocaleMessages } from '@/utils/messages';
import { type GetServerSidePropsContext } from 'next';
import React, { type ReactElement } from 'react';
import Admin from '../..';
import Create from '@/components/admin/cms/pageCollection/AddItems/ItemVideo/Create';


const AddItemsVideo = ({id}: {id: string}) => {
  return <Create idPage={id}/>
};

export default AddItemsVideo;
AddItemsVideo.messages = ['AdminCms', ...Admin.messages, ...Layout.messages];
AddItemsVideo.getLayout = function getLayout(page: ReactElement) {
  return <Layout variant={LAYOUT.cms} guard={GUARDS.CMS}>{page}</Layout>;
};

export async function getServerSideProps(context: GetServerSidePropsContext) {
  const messages = await getUserLocaleMessages(context, AddItemsVideo.messages);
  const { id } = context.query;

  return {
    props: {
      messages,
      id
    }
  };
}