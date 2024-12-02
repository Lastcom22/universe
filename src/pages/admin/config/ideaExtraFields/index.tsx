import { getUserLocaleMessages } from '@/utils/messages';
import { type GetServerSidePropsContext } from 'next';
import { type ReactElement } from 'react';
import type { IdeaExtraField } from '@prisma/client';

import Layout from '@/layout';
import ListIdeaExtraField from '@/components/admin/config/ideaExtraField/ListIdeaExtraField';
import { prisma } from '@/server/db';
import { LAYOUT } from '@/constants';
import { env } from '@/env.mjs';
import { get } from '@vercel/edge-config';

function Page({ ideasExtraFields }: { ideasExtraFields: IdeaExtraField[] }) {
  return <ListIdeaExtraField ideasExtraFields={ideasExtraFields} />;
}

Page.getLayout = function getLayout(page: ReactElement) {
  return (
    <Layout namePage="settings" variant={LAYOUT.cms}>
      {page}
    </Layout>
  );
};

Page.messages = ['Permissions', 'CreateEditExtraFields', 'Pagination', 'Unauthorized', ...Layout.messages];

export default Page;

export async function getServerSideProps(context: GetServerSidePropsContext) {
  const messages = await getUserLocaleMessages(context, Page.messages);
  const setting = await get(env.NEXT_PUBLIC_CONFIG_CLIENT);

  const ideasExtraFields = await prisma.ideaExtraField.findMany({
    orderBy: {
      position: 'asc'
    }
  });

  return {
    props: {
      messages,
      setting,
      ideasExtraFields: ideasExtraFields.map((i) => ({
        ...i,
        createdAt: i.createdAt.getTime(),
        updatedAt: i.updatedAt.getTime()
      }))
    }
  };
}
