/* eslint-disable @typescript-eslint/no-non-null-assertion */
/* eslint-disable @typescript-eslint/no-unsafe-call */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
import type { ReactElement } from 'react';
import Layout from '@/layout';
import { type GetServerSidePropsContext } from 'next';
import { getUserLocaleMessages } from '@/utils/messages';
import { LAYOUT } from '@/constants';

const Home = () => {
  return <></>;
};

Home.getLayout = function getLayout(page: ReactElement) {
  return (
    <>
      <Layout variant={LAYOUT.widgets} requiredUser={false}>{page}</Layout>
    </>
  );
};

Home.messages = ['Home', 'Contest', 'ListUser', ...Layout.messages];

export default Home;

export async function getServerSideProps(context: GetServerSidePropsContext) {
  const messages = await getUserLocaleMessages(context, Home.messages);

  return {
    props: {
      messages
    }
  };
}
