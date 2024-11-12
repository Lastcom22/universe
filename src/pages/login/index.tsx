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
import { getServerAuthSession } from '@/server/auth';

type LoginProps = {
  providers: Provider[];
  setting: EdgeConfig;
  tokenHash?: string;
  skip_sso?: boolean;
};

const LoginComponent = lazy(() => import('@/components/authentication/login'));
const LoginRtve = lazy(() => import('@/components/authentication/login/loginRtve'));
const LoginBpd = lazy(() => import('@/components/authentication/login/loginBpd'));
const LoginSantalucia = lazy(() => import('@/components/authentication/login/loginSantalucia'));
const LoginDoleo = lazy(() => import('@/components/authentication/login/loginDeoleo'));
const LoginUC3M = lazy(() => import('@/components/authentication/login/loginUC3M'));

const client = env.NEXT_PUBLIC_CONFIG_CLIENT;

const Login = ({ providers, setting, tokenHash, skip_sso }: LoginProps) => {
  if (client === 'universe-rtve' && !skip_sso) {
    return <LoginRtve token={tokenHash} />;
  }
  if (client === 'universe_bpd' && !skip_sso) {
    return <LoginBpd token={tokenHash} />;
  }

  switch (client) {
    case 'universe_santalucia': {
      return <LoginSantalucia settings={setting.login} providers={providers} />;
    }
    case 'universe_deoleo': {
      return <LoginDoleo providers={providers} setting={setting.login} />;
    }
    case 'universe_uc3m': {
      return <LoginUC3M settings={setting.login} providers={providers} />;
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

  const tokenHash = context.query.token as string;
  const skip_sso = context.query.skip_sso === 'true';
  const userSession = await getServerAuthSession(context);

  const error = context.query.error as string;

  if(error) {
    return {
      redirect: {
        permanent: false,
        destination: '/error'
      }
    };
  }

  if ((client === 'universe_uc3m' || client === 'universe_hackia' || client === 'universe_repsol') && !skip_sso && !userSession) {
    return {
      redirect: {
        permanent: false,
        destination: '/api/auth/login/saml'
      }
    };
  }

  return {
    props: {
      messages,
      providers,
      tokenHash: tokenHash ? tokenHash : null,
      setting,
      skip_sso: skip_sso ? true : false
    }
  };
}
