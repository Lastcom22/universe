import Button from '@/components/ui-component/Button';
import SelectWithTitle from '@/components/ui-component/SelectWithTitle';
import Toolbar from '@/components/ui-component/Table/Toolbar';
import { LAYOUT } from '@/constants';
import Layout from '@/layout';
import { prisma } from '@/server/db';
import { getUserLocaleMessages } from '@/utils/messages';
import type { Widget } from '@prisma/client';
import { type GetServerSidePropsContext } from 'next';
import { useTranslations } from 'next-intl';
import React, { type ReactElement } from 'react';
import Admin from '..';

const AdminCms = ({ widgets }: { widgets: Widget[] }) => {
  const t = useTranslations('AdminCms');

  return (
    <>
      <div className="h-full min-h-fit w-full bg-white" style={{ height: 800 }}>
        <SelectWithTitle options={widgets.map((w) => ({ value: w.id, text: w.name }))} id={'widgets_types'} />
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

  const widgets = await prisma.widget.findMany();

  return {
    props: {
      messages,
      widgets
    }
  };
}
