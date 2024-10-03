import type { ReactElement } from 'react';
import { useTranslations } from 'next-intl';
import { getLocaleMessages } from '@/utils/messages';
import Link from 'next/link';
import Layout from '@/layout';
import { LAYOUT } from '@/constants';
import { env } from '@/env.mjs';
import { get } from '@vercel/edge-config';
import { type EdgeConfig } from '@/types/edge_config';

const locale = env.NEXT_PUBLIC_CONFIG_DEFAULT_INTERFACE_LANGUAGE;

const NotFoundPage = () => {
  const t = useTranslations('NotFoundPage');

  return (
    <div>
      <h2 className="text-3xl font-semibold text-primary">{t('title')}</h2>
      <h3 className="mb-12 text-xl font-bold">{t('message')}</h3>
      <p className="mb-2 font-bold">Error code: 404</p>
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

export default NotFoundPage;

NotFoundPage.getLayout = function getLayout(page: ReactElement) {
  return <Layout variant={LAYOUT.minimal}>{page}</Layout>;
};

NotFoundPage.messages = ['NotFoundPage', 'Header', ...Layout.messages];

export async function getStaticProps() {
  const messages = await getLocaleMessages(locale, NotFoundPage.messages);
  const setting = (await get(env.NEXT_PUBLIC_CONFIG_CLIENT)) as EdgeConfig;
  return {
    props: {
      messages,
      setting
    }
  };
}
