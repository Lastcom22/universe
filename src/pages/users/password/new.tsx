/* eslint-disable @typescript-eslint/no-non-null-assertion */
/* eslint-disable @typescript-eslint/no-unnecessary-type-assertion */
import { LAYOUT } from '@/constants';
import Layout from '@/layout';
import { type ReactElement } from 'react';
import { getUserLocaleMessages } from '@/utils/messages';
import { type GetServerSidePropsContext } from 'next';
import ChangePassword from '@/components/user/password/changePassword';
import { Divider } from '@mui/material';
import { useTranslations } from 'next-intl';
import { get } from '@vercel/edge-config';
import { env } from '@/env.mjs';

const App = () => {
  const t = useTranslations('changePassword');

  return (
    <div className="mt-9 flex items-center justify-center sm:w-1/3">
      <div className="w-full rounded-lg bg-white p-8 shadow-md">
        <h2 className="mb-4 text-2xl font-semibold text-gray-800">{t('title')}</h2>
        <Divider className="mb-5" />
        <ChangePassword />
      </div>
    </div>
  );
};

App.getLayout = function getLayout(page: ReactElement) {
  return <Layout variant={LAYOUT.noauth}>{page}</Layout>;
};

App.messages = ['changePassword', ...Layout.messages];

export default App;

export async function getServerSideProps(context: GetServerSidePropsContext) {
  const messages = await getUserLocaleMessages(context, App.messages);
  const setting = await get(env.NEXT_PUBLIC_CONFIG_CLIENT);
  return {
    props: {
      messages,
      setting
    }
  };
}
