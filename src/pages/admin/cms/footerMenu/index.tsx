/* eslint-disable @typescript-eslint/no-unsafe-assignment */
import { Button } from '@mui/material';
import Toolbar from '@/components/ui-component/Table/Toolbar';
import { GUARDS, LAYOUT } from '@/constants';
import useLocalizeOrDefault from '@/hooks/useLocalizeOrDefault';
import Layout from '@/layout';
import { prisma } from '@/server/db';
import { api } from '@/utils/api';
import { getUserLocaleMessages } from '@/utils/messages';
import {
  DataGridPremium,
  type GridColDef,
  useGridApiRef,
  useKeepGroupedColumnsHidden,
  GridActionsCellItem
} from '@mui/x-data-grid-premium';
import type { CmsFooterMenuItem, CmsFooterMenuItemTranslations, Language } from '@prisma/client';
import { type GetServerSidePropsContext } from 'next';
import { useTranslations } from 'next-intl';
import Link from 'next/link';
import { useRouter } from 'next/router';
import React, { useState, type ReactElement } from 'react';
import Admin from '..';
import LangDataGrid from '@/utils/lang-datagrid/langDataGrid';
import { env } from '@/env.mjs';
import { get } from '@vercel/edge-config';

type MenuItem = CmsFooterMenuItem & { translations: (CmsFooterMenuItemTranslations & { lang: Language })[] };
const AdminCmsFooterMenu = ({ cmsMenuItems }: { cmsMenuItems: MenuItem[] }) => {
  const t = useTranslations('AdminCms');
  const router = useRouter();
  const apiRef = useGridApiRef();
  const translate = useLocalizeOrDefault();
  const localeText = LangDataGrid();

  const [loading, setLoading] = useState(false);

  const deleteFn = api.cmsMenuItem.deleteFooter.useMutation();
  const initialState = useKeepGroupedColumnsHidden({
    apiRef,
    initialState: {
      pinnedColumns: {
        left: ['__check__']
      }
    }
  });

  const redirect = (url: string) => () => {
    router.push(url).catch((err) => {
      console.error(err);
    });
  };
  const doDelete = (id: string) => {
    if (window.confirm(t('confirmDeleteItems'))) {
      setLoading(true);
      deleteFn
        .mutateAsync(id)
        .then(() => {
          router.reload();
        })
        .catch((err) => {
          console.log(err);
        })
        .finally(() => {
          setLoading(false);
        });
    }
  };

  const columns: GridColDef<MenuItem>[] = [
    { field: 'id', headerName: 'ID', width: 200 },
    {
      field: 'name',
      headerName: t('title'),
      valueGetter(params) {
        const translated = translate<CmsFooterMenuItemTranslations & { lang: Language }>(params.row);
        return translated.name;
      }
    },
    {
      field: 'url',
      headerName: t('url'),
      renderCell(params) {
        return (
          <Link className="text-blue-600" href={params.value}>
            {params.value}
          </Link>
        );
      },
      valueGetter(params) {
        const translated = translate<CmsFooterMenuItemTranslations & { lang: Language }>(params.row);
        return translated.url;
      }
    },
    {
      field: 'position',
      headerName: t('menu-item-position'),
      type: 'number'
    },

    {
      field: 'actions',
      type: 'actions',
      getActions: (params) => [
        <GridActionsCellItem showInMenu key={'edit'} label={t('edit')} onClick={redirect(`/admin/cms/footerMenu/edit/${params.id}`)} />,
        <GridActionsCellItem
          showInMenu
          key={'delete'}
          label={t('delete')}
          onClick={() => {
            doDelete(params.id as string);
          }}
        />
      ]
    }
  ];

  const createPage = () => {
    router.push('/admin/cms/footerMenu/create').catch((err) => {
      console.error(err);
    });
  };

  return (
    <>
      <div className="w-full p-2 text-right">
        <Button onClick={createPage} className="border border-solid border-blue-500">
          {t('add_menu_item_btn')}
        </Button>
      </div>
      <div className="h-full min-h-fit w-full bg-white" style={{ height: 600 }}>
        <DataGridPremium
          apiRef={apiRef}
          localeText={localeText}
          rows={cmsMenuItems ?? []}
          columns={columns}
          initialState={initialState}
          pagination
          loading={loading}
          checkboxSelection
          rowCount={cmsMenuItems.length}
          columnVisibilityModel={{
            state: false
          }}
          componentsProps={{
            filterPanel: { sx: { maxWidth: '90vw' } }
          }}
          components={{ Toolbar: Toolbar }}
        />
      </div>
    </>
  );
};

export default AdminCmsFooterMenu;
AdminCmsFooterMenu.messages = ['AdminCms', ...Admin.messages, ...Layout.messages];
AdminCmsFooterMenu.getLayout = function getLayout(page: ReactElement) {
  return (
    <Layout namePage="footer" variant={LAYOUT.cms} guard={GUARDS.CMS}>
      {page}
    </Layout>
  );
};

export async function getServerSideProps(context: GetServerSidePropsContext) {
  const messages = await getUserLocaleMessages(context, AdminCmsFooterMenu.messages);
  const setting = await get(env.NEXT_PUBLIC_CONFIG_CLIENT);

  const cmsMenuItems = await prisma.cmsFooterMenuItem.findMany({
    where: {
      active: true
    },
    orderBy: {
      position: 'asc'
    },
    include: {
      translations: {
        include: {
          lang: true
        }
      }
    }
  });

  return {
    props: {
      messages,
      setting,
      cmsMenuItems
    }
  };
}
