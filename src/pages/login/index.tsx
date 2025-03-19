import { LAYOUT } from '@/constants';
import Layout from '@/layout';
import type { Provider } from 'next-auth/providers';
import { getProviders } from 'next-auth/react';
import { lazy, type ReactElement } from 'react';
import { getUserLocaleMessages } from '@/utils/messages';
import { type GetServerSidePropsContext } from 'next';
import { get } from '@vercel/edge-config';
import { env } from '@/env.mjs';
import { type EdgeConfig } from '@/types/edge_config';

type LoginProps = {
  providers: Provider[];
  setting: EdgeConfig;
  skip_sso?: boolean;
};

const LoginComponent = lazy(() => import('@/components/authentication/login'));
const LoginBpd = lazy(() => import('@/components/authentication/login/loginBpd'));

const client = env.NEXT_PUBLIC_CONFIG_CLIENT;

const Login = ({ providers, setting, skip_sso }: LoginProps) => {
  switch (client) {
    case 'universe_bpd': {
      if (!skip_sso) {
        return <LoginBpd />;
      } else {
        return <LoginComponent providers={providers} settings={setting.login} />;
      }
    }
    default:
      return <LoginComponent providers={providers} settings={setting.login} />;
  }
};

Login.getLayout = function getLayout(page: ReactElement) {
  return <Layout variant={LAYOUT.noauth}>{page}</Layout>;
};

Login.messages = ['Login', ...Layout.messages];

export default Login;

export async function getServerSideProps(context: GetServerSidePropsContext) {
  const messages = await getUserLocaleMessages(context, Login.messages);
  const providers = await getProviders();
  const setting = (await get(env.NEXT_PUBLIC_CONFIG_CLIENT)) as EdgeConfig;

  const skip_sso = context.query.skip_sso === 'true';

  const error = context.query.error as string;

  if (error) {
    return {
      redirect: {
        permanent: false,
        destination: '/error'
      }
    };
  }

  return {
    props: {
      messages,
      providers,
      setting,
      skip_sso: skip_sso ? true : false
    }
  };
}
