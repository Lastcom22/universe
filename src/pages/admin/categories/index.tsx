import { GUARDS, LAYOUT } from '@/constants';
import Layout from '@/layout';
import { useState } from 'react';
import {
  DataGridPremium,
  type GridColDef,
  useKeepGroupedColumnsHidden,
  GridActionsCellItem,
  GridToolbarContainer,
  type GridRowSelectionModel,
  GridToolbar,
  GridToolbarQuickFilter
} from '@mui/x-data-grid-premium';
import { getUserLocaleMessages } from '@/utils/messages';
import { type GetServerSidePropsContext } from 'next';
import { type ReactElement } from 'react';
import Admin from '..';
import { useGridApiRef } from '@mui/x-data-grid-premium';
import { pickColorBasedOnBackground } from '@/utils/color';
import { prisma } from '@/server/db';
import type { Category } from '@prisma/client';
import { useTranslations } from 'next-intl';
import { useRouter } from 'next/router';
import { Button } from '@mui/material';
import FormDialogDelete from '@/components/ui-component/ModalsMassActions/ModalDelete';
import { convertRowIdsToStrings } from '../ideas';
import LangDataGrid from '@/utils/lang-datagrid/langDataGrid';
import { type EdgeConfig } from '@/types/edge_config';
import { env } from '@/env.mjs';
import { get } from '@vercel/edge-config';

type CategoryWithCount = Category & {
  _count: {
    ideas: number;
  };
};

const AdminCategories = ({ categories }: { categories: CategoryWithCount[] }) => {
  const apiRef = useGridApiRef();
  const t = useTranslations('AdminCategories');
  const router = useRouter();
  const [idRows, setIdRows] = useState<string[]>([]);
  const localeText = LangDataGrid();

  const initialState = useKeepGroupedColumnsHidden({
    apiRef,
    initialState: {
      columns: {
        orderedFields: ['createdAt']
      },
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

  const columns: GridColDef<CategoryWithCount>[] = [
    { field: 'id', headerName: 'ID', width: 200, pinnable: true },
    { field: 'name', headerName: t('name'), width: 200, pinnable: true },
    { field: 'selectable', headerName: t('selectable'), type: 'boolean' },
    { field: 'contestExclusive', headerName: t('contest_exclusive'), type: 'boolean' },
    { field: 'roomExclusive', headerName: t('room_exclusive'), type: 'boolean' },
    { field: 'image', headerName: t('image'), type: 'string' },
    {
      field: 'color',
      headerName: 'Color',
      width: 140,
      filterable: false,
      pinnable: true,
      renderCell: (params) => {
        return (
          <div
            style={{
              backgroundColor: params.formattedValue as string,
              color: pickColorBasedOnBackground(params.formattedValue as string, '#000', '#fff')
            }}
            className={`p-2 font-bold`}
          >
            {params.formattedValue}
          </div>
        );
      }
    },
    {
      field: 'ideas',
      headerName: t('ideas'),
      type: 'number',
      valueGetter(params) {
        return params.row._count.ideas;
      }
    },
    {
      field: 'actions',
      type: 'actions',
      headerName: 'Actions',
      getActions(params) {
        return [<GridActionsCellItem showInMenu key={'view'} label={t('view')} onClick={redirect(`/admin/categories/${params.id}`)} />];
      }
    }
  ];

  const CustomToolbar = () => {
    return (
      <div className="flex justify-between">
        <GridToolbarContainer>
          <GridToolbar />
          <div>
            <FormDialogDelete idsSelect={idRows} type="CAT" />
          </div>
        </GridToolbarContainer>
        <GridToolbarQuickFilter />
      </div>
    );
  };

  const handleGetSelectedIds = (selectionModel: GridRowSelectionModel) => {
    setIdRows(convertRowIdsToStrings(selectionModel));
  };

  return (
    <>
      <div className="w-full p-2 text-right">
        <Button onClick={redirect('/admin/categories/create')} className="border border-solid border-blue-500">
          {t('add')}
        </Button>
      </div>
      <div className="h-full min-h-fit w-full rounded bg-white" style={{ height: 600 }}>
        <DataGridPremium
          apiRef={apiRef}
          rows={categories}
          localeText={localeText}
          columns={columns}
          initialState={initialState}
          pagination
          checkboxSelection
          componentsProps={{
            filterPanel: { sx: { maxWidth: '90vw' } }
          }}
          onRowSelectionModelChange={handleGetSelectedIds}
          slots={{ toolbar: CustomToolbar }}
        />
      </div>
    </>
  );
};

export default AdminCategories;
AdminCategories.messages = ['AdminCategories', 'modalDeleteMass', ...Admin.messages, ...Layout.messages];
AdminCategories.getLayout = function getLayout(page: ReactElement) {
  return (
    <Layout namePage="category" variant={LAYOUT.cms} guard={GUARDS.BACKOFFICE}>
      {page}
    </Layout>
  );
};

export async function getServerSideProps(context: GetServerSidePropsContext) {
  const messages = await getUserLocaleMessages(context, AdminCategories.messages);
  const setting = (await get(env.NEXT_PUBLIC_CONFIG_CLIENT)) as EdgeConfig;

  const categories = await prisma.category.findMany({
    where: {
      active: true
    },
    include: {
      _count: {
        select: {
          ideas: {
            where: {
              active: true,
              state: 'PUBLISHED'
            }
          }
        }
      }
    }
  });

  return {
    props: {
      messages,
      setting,
      categories: categories.map((c) => ({
        ...c,
        createdAt: c.createdAt.getTime()
      }))
    }
  };
}
