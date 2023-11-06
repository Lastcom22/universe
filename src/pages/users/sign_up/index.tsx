import { LAYOUT } from '@/constants';
import Layout from '@/layout';
import type { ReactElement } from 'react';
import { getUserLocaleMessages } from '@/utils/messages';
import { type GetServerSidePropsContext } from 'next';
import Register from '@/components/authentication/register';

const Login = () => {
  return <Register />;
};

Login.getLayout = function getLayout(page: ReactElement) {
  return <Layout variant={LAYOUT.noauth}>{page}</Layout>;
};

Login.messages = ['Login', ...Layout.messages];

export default Login;

export async function getServerSideProps(context: GetServerSidePropsContext) {
  const messages = await getUserLocaleMessages(context, Login.messages);

  return {
    props: {
      messages
    }
  };
}
