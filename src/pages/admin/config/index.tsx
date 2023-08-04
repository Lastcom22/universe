import { GUARDS, LAYOUT } from '@/constants';
import Layout from '@/layout';
import { getUserLocaleMessages } from '@/utils/messages';
import { type GetServerSidePropsContext } from 'next';
import { type ReactElement } from 'react';
import Admin from '..';

const AdminConfig = () => {
  
  return (
    <>
      <div className="h-full min-h-fit w-full bg-white" style={{ height: 800 }}>
      CONFIG
      </div>
    </>
  );
};

export default AdminConfig;
AdminConfig.messages = ['AdminConfig', ...Admin.messages, ...Layout.messages];
AdminConfig.getLayout = function getLayout(page: ReactElement) {
  return <Layout variant={LAYOUT.cms} guard={GUARDS.BACKOFFICE}>{page}</Layout>;
};

export async function getServerSideProps(context: GetServerSidePropsContext) {
  const messages = await getUserLocaleMessages(context, AdminConfig.messages);

  return {
    props: {
      messages
    }
  };
}
