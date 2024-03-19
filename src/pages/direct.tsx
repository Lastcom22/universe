import type { ReactElement } from 'react';
import Layout from '@/layout';
import { type GetServerSidePropsContext } from 'next';
import { getUserLocaleMessages } from '@/utils/messages';
import { get } from '@vercel/edge-config';
import {type EdgeConfig } from '@/types/edge_config';
import { env } from '@/env.mjs';

const Direct = () => {
  return <></>;
};

Direct.getLayout = function getLayout(page: ReactElement) {
  return (
    <>
      <Layout>{page}</Layout>
    </>
  );
};

Direct.messages = ['Direct', ...Layout.messages];

export default Direct;

export async function getServerSideProps(context: GetServerSidePropsContext) {
  const messages = await getUserLocaleMessages(context, Direct.messages);
  const setting = await get(env.NEXT_PUBLIC_CONFIG_CLIENT) as EdgeConfig;
  const jjsj = 'h53Nr+Av7Jt4WGZ2IdoKwFXom9hAxq2QnDYZZ5U+fU9hpAVee99P3z5GC5fRZI90yNPq07ZxTYnlq4QlHIBopP9Q46Bly8V67P6j006vgqcyoCyAPH5gFZaiOJBRwK3ecvkFOtI5CfR/+ZV2bsV3msK6RdE+0umdmuRma75apOUeyYbsEnyCtmxq4TJQPY/e3nUMVuLvS4XwT/ei0DpRW3NVU+mKTq5IRCinIrT0jX0ElFaRfM7xEdMWN0O/TPkUvx09q5WbxpVSEF1diQPNMXre4T6iQOQvtnOEJNZyw16KMuNTQsfjiYGGR5OAjCnM15VB0JY1RecJW3miVLgKng=='

  console.log(encodeURIComponent(jjsj))

  return {
    props: {
      messages,
      setting
    }
  };
}