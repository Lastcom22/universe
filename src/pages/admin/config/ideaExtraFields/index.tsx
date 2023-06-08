import { getUserLocaleMessages } from '@/utils/messages';
import { type GetServerSidePropsContext } from 'next';
import { type ReactElement } from 'react';
import type { IdeaExtraField } from "@prisma/client";

import Layout from '@/layout';
import ListIdeaExtraField from '@/components/ideaExtraField/ListIdeaExtraField';
import { prisma } from '@/server/db';
import { LAYOUT } from '@/constants';

function Page({ ideasExtraFields }: { ideasExtraFields: IdeaExtraField[] }) {
  return <ListIdeaExtraField ideasExtraFields={ideasExtraFields} />;
}

Page.getLayout = function getLayout(page: ReactElement) {
  return <Layout variant={LAYOUT.cms}>{page}</Layout>;
};

Page.messages = ['Permissions', 'CreateEditExtraFields', 'Pagination', 'Unauthorized', ...Layout.messages];

export default Page;

export async function getServerSideProps(context: GetServerSidePropsContext) {
  const messages = await getUserLocaleMessages(context, Page.messages);

  const ideasExtraFields = await prisma.ideaExtraField.findMany({})

  return {
    props: {
      messages,
      ideasExtraFields: ideasExtraFields.map((i) => ({
        ...i,
        createdAt: i.createdAt.getTime(),
        updatedAt: i.updatedAt.getTime()
      }))
    }
  };
}
