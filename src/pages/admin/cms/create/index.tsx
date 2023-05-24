import { LAYOUT } from '@/constants';
import Layout from '@/layout';
import { getUserLocaleMessages } from '@/utils/messages';
import { type GetServerSidePropsContext } from 'next';
import { useTranslations } from 'next-intl';
import React, { type ReactElement } from 'react';
import Admin from '..';

const CreatePage = () => {
  const t = useTranslations('AdminCms');

  return (
    <>
      <div className="h-full min-h-fit w-full bg-white" style={{ height: 800 }}>

      </div>
    </>
  );
};

export default CreatePage;
CreatePage.messages = ['AdminCms', ...Admin.messages, ...Layout.messages];
CreatePage.getLayout = function getLayout(page: ReactElement) {
  return <Layout variant={LAYOUT.cms}>{page}</Layout>;
};

export async function getServerSideProps(context: GetServerSidePropsContext) {
  const messages = await getUserLocaleMessages(context, CreatePage.messages);

  return {
    props: {
      messages,
    }
  };
}
