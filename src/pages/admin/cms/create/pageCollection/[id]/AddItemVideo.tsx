import React, { type ReactElement } from 'react';
import { get } from '@vercel/edge-config';
import { type GetServerSidePropsContext } from 'next';

import { GUARDS, LAYOUT } from '@/constants';
import Layout from '@/layout';
import { getUserLocaleMessages } from '@/utils/messages';
import { env } from '@/env.mjs';
import { type EdgeConfig } from '@/types/edge_config';
import VideoItemForm from '@/components/admin/cms/pages/pageCollection/items/video/VideoItemForm';
import Admin from '../..';

const AddItemsVideo = ({ id }: { id: string }) => {
  return <VideoItemForm mode='create' idPage={id} />;
};

export default AddItemsVideo;
AddItemsVideo.messages = ['AdminCms', ...Admin.messages, ...Layout.messages];
AddItemsVideo.getLayout = function getLayout(page: ReactElement) {
  return (
    <Layout namePage="addItem" variant={LAYOUT.cms} guard={GUARDS.CMS}>
      {page}
    </Layout>
  );
};

export async function getServerSideProps(context: GetServerSidePropsContext) {
  const messages = await getUserLocaleMessages(context, AddItemsVideo.messages);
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
      id,
      setting
    }
  };
}
