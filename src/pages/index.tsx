/* eslint-disable @typescript-eslint/no-non-null-assertion */
/* eslint-disable @typescript-eslint/no-unsafe-call */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
import { api } from '@/utils/api';
import type { ReactElement } from 'react';
import Layout from '@/layout';
import Loader from '@/components/ui-component/Loader';
import { type GetStaticPropsContext } from 'next';
import { getLocaleMessages } from '@/utils/messages';
import { LAYOUT } from '@/constants';

const Home = () => {
  const users = api.example.getAll.useQuery();

  if (users.isLoading) {
    return <Loader />;
  }
  return (
    <>
      
    </>
  );
};

Home.getLayout = function getLayout(page: ReactElement) {
  return <Layout variant={LAYOUT.widgets}>{page}</Layout>;
};

Home.messages = ['Home', 'Contest', ...Layout.messages];

export default Home;

export async function getStaticProps({ locale }: GetStaticPropsContext) {
  const messages = await getLocaleMessages(locale, Home.messages);
  return {
    props: {
      messages
    }
  };
}
