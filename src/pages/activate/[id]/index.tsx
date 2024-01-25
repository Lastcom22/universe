import { type ReactElement } from 'react';

import Layout from '@/layout/index';
import { type GetServerSidePropsContext } from 'next';
import { getUserLocaleMessages } from '@/utils/messages';
import { prisma } from '@/server/db';
import { useTranslations } from 'next-intl';

function Page({ success }: { success: boolean }) {
  const t = useTranslations('ActivateUser');
  return <>{success ? t('successfully_activated') : t('error_activating')}</>;
}

Page.getLayout = function getLayout(page: ReactElement) {
  return <Layout>{page}</Layout>;
};

Page.messages = ['ActivateUser', ...Layout.messages];

export default Page;

export async function getServerSideProps(context: GetServerSidePropsContext) {
  const messages = await getUserLocaleMessages(context, Page.messages);

  const { id } = context.query;

  const user = await prisma.user.findFirst({
    where: {
      id: id as string
    }
  });

  if (!user) {
    return {
      redirect: {
        permanent: false,
        destination: '/404'
      }
    };
  }
  let success = false;

  if (!user.emailVerified) {
    const updatedUser = await prisma.user.update({
      where: {
        id: user.id
      },
      data: {
        emailVerified: new Date(),
        confirmed: true
      }
    });
    if (updatedUser.emailVerified) {
      success = true;
    }
  }

  return {
    props: {
      messages,
      success
    }
  };
}
