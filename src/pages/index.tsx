/* eslint-disable @typescript-eslint/no-non-null-assertion */
/* eslint-disable @typescript-eslint/no-unsafe-call */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
import { api } from '@/utils/api';
import type { ReactElement } from 'react';
import Layout from '@/layout';
import Loader from '@/components/ui-component/Loader';
import Button from '@/components/ui-component/Button';
import { type GetStaticPropsContext } from 'next';
import { useTranslations } from 'next-intl';
import { useRouter } from 'next/router';
import SlideVideo from '@/components/ui-component/SlideVideo';
import { getLocaleMessages } from '@/utils/messages';

const Home = () => {
  const users = api.example.getAll.useQuery();
  const t = useTranslations('Home');
  const { locale } = useRouter();

  if (users.isLoading) {
    return <Loader />;
  }
  return (
    <>
      <SlideVideo />
      <h1 className="text-5xl font-extrabold tracking-tight sm:text-[5rem]">Universe</h1>
      <div>
        {t.rich('description', {
          locale,
          p: (children) => <p>{children}</p>,
          code: (children) => <code>{children}</code>
        })}
      </div>
      <ul>
        {Home.messages.map((componentName) => (
          <li key={componentName} className={'mb-2'}>
            <code>{componentName}</code>
          </li>
        ))}
      </ul>
      <div className="flex flex-col items-center gap-2">
        <Button primary label={'Primario'} />
        <Button label={t('secondary')} />
        <div className="text-xl">
          {users.data?.map((item) => {
            return (
              <p key={`user-${item.id}`}>
                {item.name} - {item.email}
              </p>
            );
          })}
        </div>
      </div>
    </>
  );
};

Home.getLayout = function getLayout(page: ReactElement) {
  return <Layout>{page}</Layout>;
};

Home.messages = ['Home', ...Layout.messages];

export default Home;

export async function getStaticProps({ locale }: GetStaticPropsContext) {
  const messages = await getLocaleMessages(locale, Home.messages);
  return {
    props: {
      messages
    }
  };
}
