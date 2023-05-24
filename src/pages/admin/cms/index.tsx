import { LAYOUT } from '@/constants';
import Layout from '@/layout';
import { getUserLocaleMessages } from '@/utils/messages';
import { type GetServerSidePropsContext } from 'next';
import { type ReactElement } from 'react';
import Admin from '..';

const AdminCms = () => {
  
  return (
    <>
      <div className="h-full min-h-fit w-full bg-white" style={{ height: 800 }}>
      CMS
      </div>
    </>
  );
};

export default AdminCms;
AdminCms.messages = ['AdminCms', ...Admin.messages, ...Layout.messages];
AdminCms.getLayout = function getLayout(page: ReactElement) {
  return <Layout variant={LAYOUT.cms}>{page}</Layout>;
};

export async function getServerSideProps(context: GetServerSidePropsContext) {
  const messages = await getUserLocaleMessages(context, AdminCms.messages);

  return {
    props: {
      messages
    }
  };
}
