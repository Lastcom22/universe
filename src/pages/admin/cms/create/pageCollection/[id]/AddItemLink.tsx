import React, { type ReactElement } from 'react';
import { type GetServerSidePropsContext } from 'next';
import { get } from '@vercel/edge-config';

import { GUARDS, LAYOUT } from '@/constants';
import Layout from '@/layout';
import { getUserLocaleMessages } from '@/utils/messages';
import { env } from '@/env.mjs';
import { type EdgeConfig } from '@/types/edge_config';
import LinkItemForm from '@/components/admin/cms/pages/pageCollection/items/link/LinkItemForm';
import Admin from '../..';

const AddItemsLink = ({ id }: { id: string }) => {
  return <LinkItemForm mode='create' idPage={id} />;
};

export default AddItemsLink;
AddItemsLink.messages = ['AdminCms', ...Admin.messages, ...Layout.messages];
AddItemsLink.getLayout = function getLayout(page: ReactElement) {
  return (
    <Layout namePage="addItem" variant={LAYOUT.cms} guard={GUARDS.CMS}>
      {page}
    </Layout>
  );
};

export async function getServerSideProps(context: GetServerSidePropsContext) {
  const messages = await getUserLocaleMessages(context, AddItemsLink.messages);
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
