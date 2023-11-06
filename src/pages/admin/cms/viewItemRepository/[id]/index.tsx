import { GUARDS, LAYOUT } from '@/constants';
import Layout from '@/layout';
import { getUserLocaleMessages } from '@/utils/messages';
import { type GetServerSidePropsContext } from 'next';
import React, { type ReactElement } from 'react';
import Admin from '../..';
import ItemsInfoRepository from '@/components/ui-component/Admin/CMS/View/itemsRepository/itemInfo';

const ViewItemRepository = ({ id }: { id: string }) => {
  return (
    <>
      <ItemsInfoRepository id={id} />
    </>
  );
};

export default ViewItemRepository;
ViewItemRepository.messages = ['AdminCms', ...Admin.messages, ...Layout.messages];
ViewItemRepository.getLayout = function getLayout(page: ReactElement) {
  return (
    <Layout variant={LAYOUT.cms} guard={GUARDS.CMS}>
      {page}
    </Layout>
  );
};

export async function getServerSideProps(context: GetServerSidePropsContext) {
  const messages = await getUserLocaleMessages(context, ViewItemRepository.messages);
  const { id } = context.query;

  return {
    props: {
      messages,
      id
    }
  };
}
