import type { ReactElement } from 'react';
import Layout from '@/layout';
import { type GetServerSidePropsContext } from 'next';
import { getUserLocaleMessages } from '@/utils/messages';
import { LAYOUT } from '@/constants';
import { get } from '@vercel/edge-config';
import {type EdgeConfig } from '@/types/edge_config';
import { env } from '@/env.mjs';
import { type Metadata } from 'next';

export const metadata: Metadata = {
  title: 'This page has a title 🤔',
  description: 'Page description',
  openGraph: {
    title: 'This page has a title 🤔',
    description: 'Page description',
    images: [
      {
        url: 'https://universe-demos.vercel.app/assets/images/logo.png',
        width: 1200,
        height: 630,
      },
    ],
    url: 'https://universe-demos.vercel.app',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'This page has a title 🤔',
    description: 'Page description',
    images: ['https://universe-demos.vercel.app/assets/images/logo.png'],
  },
};

export function generateMetadata(): Metadata {
  return {
    title: 'Next.js',
    description: 'Page description',
  openGraph: {
    title: 'This page has a title 🤔',
    description: 'Page description',
    images: [
      {
        url: 'https://universe-demos.vercel.app/assets/images/logo.png',
        width: 1200,
        height: 630,
      },
    ],
    url: 'https://universe-demos.vercel.app',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'This page has a title 🤔',
    description: 'Page description',
    images: ['https://universe-demos.vercel.app/assets/images/logo.png'],
  },
  }
}

const Home = () => {
  return <></>;
};

Home.getLayout = function getLayout(page: ReactElement) {
  return (
    <>
      <Layout variant={LAYOUT.widgets}>{page}</Layout>
    </>
  );
};

Home.messages = ['Home', 'Contest', 'ListUser', 'IdeaComponent', ...Layout.messages];

export default Home;

export async function getServerSideProps(context: GetServerSidePropsContext) {
  const messages = await getUserLocaleMessages(context, Home.messages);
  const setting = await get(env.NEXT_PUBLIC_CONFIG_CLIENT) as EdgeConfig;

  return {
    props: {
      messages,
      setting
    }
  };
}
