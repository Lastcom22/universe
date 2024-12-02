import UpdatePermission from '@/components/admin/config/permissions/UpdatePermission';
import { getUserLocaleMessages } from '@/utils/messages';
import { type GetServerSidePropsContext } from 'next';
import { type ReactElement } from 'react';
import Layout from '@/layout';
import { useRouter } from 'next/router';
import { GUARDS, LAYOUT } from '@/constants';
import { env } from '@/env.mjs';
import { get } from '@vercel/edge-config';

function Page() {
  const router = useRouter();
  const idPermission = router.query.id as string;

  return <UpdatePermission id={idPermission} />;
}

Page.getLayout = function getLayout(page: ReactElement) {
  return (
    <Layout namePage="settings" variant={LAYOUT.cms} guard={GUARDS.BACKOFFICE}>
      {page}
    </Layout>
  );
};

Page.messages = ['UpdatePermission', 'Unauthorized', ...Layout.messages];

export default Page;

export async function getServerSideProps(context: GetServerSidePropsContext) {
  const messages = await getUserLocaleMessages(context, Page.messages);
  const setting = await get(env.NEXT_PUBLIC_CONFIG_CLIENT);
  return {
    props: {
      messages,
      setting
    }
  };
}
