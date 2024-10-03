import type { ReactElement } from 'react';
import { type GetServerSidePropsContext } from 'next';
import { useTranslations } from 'next-intl';
import { getUserLocaleMessages } from '@/utils/messages';
import Link from 'next/link';
import Layout from '@/layout';
import { GUARDS, LAYOUT } from '@/constants';
import { type EdgeConfig } from '@/types/edge_config';
import { get } from '@vercel/edge-config';
import { env } from '@/env.mjs';

const Unauthorized = () => {
  const t = useTranslations('Unauthorized');

  return (
    <div>
      <h2 className="text-3xl font-semibold text-primary">{t('title')}</h2>
      <h3 className="mb-12 text-xl font-bold">{t('message')}</h3>
      <p className="mb-2 font-bold">Error code: 402</p>
      <p>Puedes visitar los siguientes links:</p>
      <ul>
        <li className="text-secondary">
          <Link href={'/'}>Home</Link>
        </li>
        <li className="text-secondary">
          <Link href={'/help'}>Ayuda</Link>
        </li>
      </ul>
    </div>
  );
};

export default Unauthorized;

Unauthorized.getLayout = function getLayout(page: ReactElement) {
  return (
    <Layout variant={LAYOUT.minimal} guard={GUARDS.AUTH}>
      {page}
    </Layout>
  );
};

Unauthorized.messages = ['Unauthorized', ...Layout.messages];

export async function getServerSideProps(context: GetServerSidePropsContext) {
  const messages = await getUserLocaleMessages(context, Unauthorized.messages);
  const setting = (await get(env.NEXT_PUBLIC_CONFIG_CLIENT)) as EdgeConfig;

  return {
    props: {
      messages,
      setting
    }
  };
}
