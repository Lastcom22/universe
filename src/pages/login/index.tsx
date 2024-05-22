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
import { getTokenProps } from '@/utils/loginWithToken/userWithToken';
import { type User } from '@prisma/client';
import { getServerAuthSession } from '@/server/auth';

type LoginProps = {
  providers: Provider[];
  setting: EdgeConfig;
  user?: User;
  error?: string;
  skip_sso?: boolean;
};

const LoginComponent = lazy(() => import('@/components/authentication/login'));
const LoginRtve = lazy(() => import('@/components/authentication/login/loginRtve'));
const LoginSantalucia = lazy(() => import('@/components/authentication/login/loginSantalucia'));
const LoginDoleo = lazy(() => import('@/components/authentication/login/loginDeoleo'));
const LoginHackiaAndRepsol = lazy(() => import('@/components/authentication/login/loginHackiaAndRepsol'));
const LoginUC3M = lazy(() => import('@/components/authentication/login/loginUC3M'));

const client = env.NEXT_PUBLIC_CONFIG_CLIENT;

const Login = ({ providers, setting, user, error, skip_sso }: LoginProps) => {
  if (client === 'universe-rtve' && !skip_sso) {
    return <LoginRtve error={error} setting={setting} user={user} />;
  }
  switch (client) {
    case 'universe_santalucia': {
      return <LoginSantalucia settings={setting.login} providers={providers} />;
    }
    case 'universe_deoleo': {
      return <LoginDoleo providers={providers} setting={setting.login} />;
    }
    case 'universe_hackia':
    case 'universe_repsol': {
      return <LoginHackiaAndRepsol providers={providers} setting={setting.login} />;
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

  if (tokenHash && client === 'universe-rtve' && !userSession) {
    try {
      const { user, error } = await getTokenProps(tokenHash);
      return {
        props: {
          user,
          messages,
          providers,
          setting,
          error
        }
      };
    } catch (error) {
      return {
        redirect: {
          permanent: false,
          destination: '/error'
        }
      };
    }
  }

  if (client === 'universe_uc3m' && !skip_sso && !userSession) {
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
      setting,
      skip_sso: skip_sso ? true : false
    }
  };
}
