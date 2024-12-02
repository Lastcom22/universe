import React, { type ReactElement } from 'react';
import { get } from '@vercel/edge-config';
import { type GetServerSidePropsContext } from 'next';

import { GUARDS, LAYOUT } from '@/constants';
import Layout from '@/layout';
import { getUserLocaleMessages } from '@/utils/messages';
import { env } from '@/env.mjs';
import { type EdgeConfig } from '@/types/edge_config';
import ModalItemForm from '@/components/admin/cms/pages/pageCollection/items/modal/ModalItemForm';
import Admin from '../..';

const AddItemsModal = ({ id }: { id: string }) => {
  return <ModalItemForm mode='create' idPage={id} />;
};

export default AddItemsModal;
AddItemsModal.messages = ['AdminCms', ...Admin.messages, ...Layout.messages];
AddItemsModal.getLayout = function getLayout(page: ReactElement) {
  return (
    <Layout namePage="addItem" variant={LAYOUT.cms} guard={GUARDS.CMS}>
      {page}
    </Layout>
  );
};

export async function getServerSideProps(context: GetServerSidePropsContext) {
  const messages = await getUserLocaleMessages(context, AddItemsModal.messages);
  const setting = (await get(env.NEXT_PUBLIC_CONFIG_CLIENT)) as EdgeConfig;
  const { id } = context.query;

  const cmsDisabled = setting.cms.innovation_portal_level === 'false';

  if (cmsDisabled) {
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
      setting,
      id
    }
  };
}
