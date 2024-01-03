import type { ReactElement } from 'react';
import { type GetStaticPropsContext } from 'next';
import { useTranslations } from 'next-intl';
import { getLocaleMessages } from '@/utils/messages';
import Link from 'next/link';
import Layout from '@/layout';
import { LAYOUT } from '@/constants';

const NotFoundPage = () => {
  const t = useTranslations('NotFoundPage');

  return (
    <div>
      <h2 className='text-3xl text-primary font-semibold'>{t('title')}</h2>
      <h3 className='text-xl font-bold mb-12'>{t('message')}</h3>
      <p className='font-bold mb-2'>Error code: 404</p>
      <p>Puedes visitar los siguientes links:</p>
      <ul>
		<li className='text-secondary'><Link href={"/"}>Home</Link></li>
		<li className='text-secondary'><Link href={"/help"}>Ayuda</Link></li>
	  </ul>
    </div>
  );
};

export default NotFoundPage;

NotFoundPage.getLayout = function getLayout(page: ReactElement) {
  return <Layout variant={LAYOUT.minimal}>{page}</Layout>;
};

NotFoundPage.messages = ['NotFoundPage', 'Header', ...Layout.messages];

export async function getStaticProps({ locale }: GetStaticPropsContext) {
  const messages = await getLocaleMessages(locale, NotFoundPage.messages);
  return {
    props: {
      messages
    }
  };
}


