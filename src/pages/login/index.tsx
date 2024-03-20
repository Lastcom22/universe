/* eslint-disable @typescript-eslint/no-floating-promises */
/* eslint-disable @typescript-eslint/await-thenable */
import { LAYOUT } from '@/constants';
import Layout from '@/layout';
import type { Provider } from 'next-auth/providers';
import { getProviders, signIn } from 'next-auth/react';
import { lazy, type ReactElement } from 'react';
import { getUserLocaleMessages } from '@/utils/messages';
import { type GetServerSidePropsContext } from 'next';
import { get } from '@vercel/edge-config';
import { env } from '@/env.mjs';
import { type EdgeConfig } from '@/types/edge_config';
import { getTokenProps } from '@/utils/loginWithToken/userWithToken';
import { type User } from '@prisma/client';
import { useRouter } from 'next/router';
import { useTranslations } from 'next-intl';

type LoginProps = {
  providers: Provider[];
  setting: EdgeConfig;
  user?: User;
  error?: string;
};

const LoginComponent = lazy(() => import('@/components/authentication/login'));
const clientRTVE = env.NEXT_PUBLIC_CONFIG_CLIENT === 'universe-rtve'; 

const Login = ({ providers, setting, user, error }: LoginProps) => {
  const router = useRouter();
  const t = useTranslations('Login');
  const LoginError = router.query.error as string;

  if (clientRTVE) {
    const loginType = setting?.login.type === 'username';
    if (user) {
      signIn('credentials', {
        email: loginType ? user.name : user.email,
        password: '',
        redirect: false
      })
        .then(() => {
          router.push('/').catch((err) => console.log(err));
        })
        .catch((err) => console.error(err));
    } else {
      if (error) {
        router.replace(`/login?error=${error}`);
      }
    }

    return (
      <>
        {LoginError && t(LoginError)}
        <h3 className="font-semibold">Para iniciar sesión, accede a través de Intranet</h3>
      </>
    );
  }

  return <LoginComponent providers={providers} settings={setting.login} />;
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

  if (tokenHash && clientRTVE) {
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

  return {
    props: {
      messages,
      providers,
      setting
    }
  };
}
