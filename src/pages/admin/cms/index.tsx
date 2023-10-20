/* eslint-disable @typescript-eslint/no-unsafe-assignment */
import { Button } from '@mui/material';
import Toolbar from '@/components/ui-component/Table/Toolbar';
import { GUARDS, LAYOUT } from '@/constants';
import Layout from '@/layout';
import { prisma } from '@/server/db';
import { getUserLocaleMessages } from '@/utils/messages';
import { DataGridPremium, type GridColDef, useGridApiRef, useKeepGroupedColumnsHidden, GridActionsCellItem } from '@mui/x-data-grid-premium';
import type { Page } from '@prisma/client';
import { type GetServerSidePropsContext } from 'next';
import { useTranslations } from 'next-intl';
import { useRouter } from 'next/router';
import React, { type ReactElement } from 'react';
import Admin from '..';

const AdminCms = ({ pages }: { pages: Page[] }) => {
  const t = useTranslations('AdminCms');
  const router = useRouter()
  const apiRef = useGridApiRef();
  const initialState = useKeepGroupedColumnsHidden({
    apiRef,
    initialState: {
      pinnedColumns: {
        left: ['__check__', 'id']
      }
    }
  });

  const redirect = (url: string) => () => {
    router.push(url).catch((err) => {
      console.error(err)
    })
  }

  const columns: GridColDef[] = [
    { field: 'id', headerName: 'ID', width: 200, filterable: false, pinnable: true },
    {
      field: 'title',
      headerName: 'Title'
    },
    {
      field: 'createdAt',
      headerName: 'Created At'
    },
    {
      field: 'updatedAt',
      headerName: 'Updated At'
    },
    {
      field: 'actions',
      type: 'actions',
      headerName: 'Action',
      getActions: (params) => [
        <GridActionsCellItem showInMenu key={"edit"} label="Edit" onClick={redirect(`/admin/cms/edit/${params.id}`)} />
      ]
    }
  ];

  const createPage = (page: string) => {
    router.push(`/admin/cms/${page}`).catch((err) => {console.error(err)})
  }

  return (
    <>
      <div className='w-full text-right p-2'>
        <Button onClick={()=>createPage('create')} className="border border-solid border-blue-500 mx-2">{t("add_page_btn")}</Button>
        <Button onClick={()=>createPage('create/pageDirectory')} className="border border-solid border-blue-500 mx-2">{t("add_page_directory")}</Button>
        <Button onClick={()=>createPage('create/pageCollection')} className="border border-solid border-blue-500 mx-2">{t("add_page_collection")}</Button>
      </div>
      <div className="h-full min-h-fit w-full bg-white rounded" style={{ height: 600 }}>
        <DataGridPremium
          apiRef={apiRef}
          rows={pages ?? []}
          columns={columns}
          initialState={initialState}
          pagination
          checkboxSelection
          rowCount={pages.length}
          columnVisibilityModel={{
            state: false
          }}
          components={{ Toolbar: Toolbar }}
        />
      </div>
    </>
  );
};

export default AdminCms;
AdminCms.messages = ['AdminCms', ...Admin.messages, ...Layout.messages];
AdminCms.getLayout = function getLayout(page: ReactElement) {
  return <Layout variant={LAYOUT.cms} guard={GUARDS.CMS}>{page}</Layout>;
};

export async function getServerSideProps(context: GetServerSidePropsContext) {
  const messages = await getUserLocaleMessages(context, AdminCms.messages);

  const pages = await prisma.page.findMany()

  const formatter = new Intl.DateTimeFormat('es-ES', { dateStyle: 'long', timeStyle: 'medium' });

  const formattedPages = pages.map((page) => ({
    ...page,
    createdAt: formatter.format(page.createdAt),
    updatedAt: formatter.format(page.updatedAt)
  }));

  return {
    props: {
      messages,
      pages: formattedPages
    }
  };
}
