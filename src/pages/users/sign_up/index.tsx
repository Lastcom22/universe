import { LAYOUT } from '@/constants';
import Layout from '@/layout';
import type { ReactElement } from 'react';
import { getUserLocaleMessages } from '@/utils/messages';
import { type GetServerSidePropsContext } from 'next';
import Register from '@/components/authentication/register';

const sign_up = () => {
  return <Register />;
};

sign_up.getLayout = function getLayout(page: ReactElement) {
  return <Layout variant={LAYOUT.noauth}>{page}</Layout>;
};

sign_up.messages = ['Login', ...Layout.messages];

export default sign_up;

export async function getServerSideProps(context: GetServerSidePropsContext) {
  const messages = await getUserLocaleMessages(context, sign_up.messages);

  return {
    props: {
      messages
    }
  };
}
