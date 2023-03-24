import { LAYOUT } from '@/constants';
import Layout from '@/layout';
import { getLocaleMessages } from '@/utils/messages';
import { type GetStaticPropsContext } from 'next';
import { type ReactElement } from 'react';

const Admin = () => {
  return <>admin</>;
};

export default Admin;

Admin.getLayout = function getLayout(page: ReactElement) {
  return <Layout variant={LAYOUT.cms}>{page}</Layout>;
};

Admin.messages = ['Admin', ...Layout.messages];

export async function getStaticProps({ locale }: GetStaticPropsContext) {
  const messages = await getLocaleMessages(locale, Admin.messages);
  return {
    props: {
      messages
    }
  };
}
