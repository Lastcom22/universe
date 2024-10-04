/* eslint-disable @typescript-eslint/no-non-null-assertion */
/* eslint-disable @typescript-eslint/no-unnecessary-type-assertion */
import { LAYOUT } from '@/constants';
import Layout from '@/layout';
import { type ReactElement } from 'react';
import { getUserLocaleMessages } from '@/utils/messages';
import { type GetServerSidePropsContext } from 'next';
import SendEmail from '@/components/authentication/sendEmailRegister/sendEmail';
import { prisma } from '@/server/db';
import { env } from '@/env.mjs';
import { get } from '@vercel/edge-config';

const App = ({ email }: { email: string }) => {
  return <SendEmail email={email} />;
};

App.getLayout = function getLayout(page: ReactElement) {
  return <Layout variant={LAYOUT.noauth}>{page}</Layout>;
};

App.messages = ['ConfirmEmail', ...Layout.messages];

export default App;

export async function getServerSideProps(context: GetServerSidePropsContext) {
  const messages = await getUserLocaleMessages(context, App.messages);
  const setting = await get(env.NEXT_PUBLIC_CONFIG_CLIENT);

  const { email } = context.query;

  const decodedEmail = email ? decodeURIComponent(email as string) : '';

  const user = await prisma.user.findUnique({
    where: {
      email: decodedEmail
    }
  });

  if (!email || !user || user.confirmed) {
    return {
      redirect: {
        permanent: false,
        destination: '/login'
      }
    };
  }

  return {
    props: {
      messages,
      setting,
      email: decodedEmail
    }
  };
}
