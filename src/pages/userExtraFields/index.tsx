import { getUserLocaleMessages } from '@/utils/messages';
import { type GetServerSidePropsContext } from 'next';
import { type ReactElement } from 'react';
import Layout from '@/layout';
import ListUserExtraField from '@/components/userExtraField/ListUserExtraField';

function Page() {
  return <ListUserExtraField />;
}

Page.getLayout = function getLayout(page: ReactElement) {
  return <Layout>{page}</Layout>;
};

Page.messages = ['Permissions', 'CreateEditUserExtraFields', 'Pagination', 'Unauthorized', ...Layout.messages];

export default Page;

export async function getServerSideProps(context: GetServerSidePropsContext) {
  const messages = await getUserLocaleMessages(context, Page.messages);

  return {
    props: {
      messages
    }
  };
}
