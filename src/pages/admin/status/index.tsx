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
import { prisma } from '@/server/db';
import type { LifeCycle, LifeCycleGroup } from '@prisma/client';
import { useTranslations } from 'next-intl';
import { useRouter } from 'next/router';
import { Button } from '@mui/material';
import FormDialogDelete from '@/components/ui-component/ModalsMassActions/ModalDelete';
import { convertRowIdsToStrings } from '../ideas';
import { api } from '@/utils/api';
import LangDataGrid from '@/utils/lang-datagrid/langDataGrid';
import { env } from '@/env.mjs';
import { get } from '@vercel/edge-config';

type statusWithCount = LifeCycle & {
  LifeCycleGroup: LifeCycleGroup;
  _count: {
    ideas: number;
  };
};

const AdminStatus = ({ status, lifeCycleGroup }: { status: statusWithCount[]; lifeCycleGroup: LifeCycleGroup[] }) => {
  const apiRef = useGridApiRef();
  const t = useTranslations('AdminStatus');
  const router = useRouter();
  const [idRows, setIdRows] = useState<string[]>([]);

  const localeText = LangDataGrid();

  const DeleteStatus = api.lifeCycle.delete.useMutation();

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

  const deleteSatus = (id: string) => {
    if (window.confirm(t('modalDelete.textButton'))) {
      DeleteStatus.mutateAsync(id)
        .then(() => router.reload())
        .catch((err) => console.log(err));
    }
  };

  const columns: GridColDef<statusWithCount>[] = [
    { field: 'id', headerName: 'ID', width: 200, pinnable: true },
    { field: 'name', headerName: t('name'), width: 200, pinnable: true },
    { field: 'order', headerName: t('order'), type: 'number', width: 70, pinnable: true },
    { field: 'vote', headerName: t('vote'), type: 'boolean' },
    { field: 'comment', headerName: t('comment'), type: 'boolean' },
    { field: 'contribute', headerName: t('contribute'), type: 'boolean' },
    { field: 'edit', headerName: t('edit'), type: 'boolean' },
    {
      field: 'ideas',
      headerName: t('ideas'),
      type: 'number',
      valueGetter(params) {
        return params.row._count.ideas;
      }
    },
    {
      field: 'LifeCycleGroup',
      headerName: t('CycleGroup'),
      width: 100,
      pinnable: true,
      type: 'singleSelect',
      valueOptions() {
        return lifeCycleGroup?.map((group) => group.name) ?? [];
      },
      valueGetter: (params) => {
        return params.row.LifeCycleGroup.name;
      }
    },
    {
      field: 'actions',
      type: 'actions',
      headerName: t('actions'),
      getActions(params) {
        return [
          <GridActionsCellItem showInMenu key={'view'} label={t('view')} onClick={redirect(`/admin/status/${params.id}/view`)} />,
          <GridActionsCellItem showInMenu key={'edit'} label={t('edit')} onClick={redirect(`/admin/status/${params.id}/edit`)} />,
          <GridActionsCellItem showInMenu key={'del'} label={t('delete')} onClick={() => deleteSatus(params.id as string)} />
        ];
      }
    }
  ];

  const CustomToolbar = () => {
    return (
      <div className="flex justify-between">
        <GridToolbarContainer>
          <GridToolbar />
          <div>
            <FormDialogDelete idsSelect={idRows} type="STATUS" />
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
        <Button onClick={redirect('/admin/status/create')} className="border border-solid border-blue-500">
          {t('add')}
        </Button>
      </div>
      <div className="h-full min-h-fit w-full rounded bg-white" style={{ height: 600 }}>
        <DataGridPremium
          apiRef={apiRef}
          localeText={localeText}
          rows={status}
          columns={columns}
          initialState={initialState}
          pagination
          checkboxSelection
          onRowSelectionModelChange={handleGetSelectedIds}
          componentsProps={{
            filterPanel: { sx: { maxWidth: '90vw' } }
          }}
          slots={{ toolbar: CustomToolbar }}
        />
      </div>
    </>
  );
};

export default AdminStatus;
AdminStatus.messages = ['AdminStatus', 'modalDeleteMass', ...Admin.messages, ...Layout.messages];
AdminStatus.getLayout = function getLayout(page: ReactElement) {
  return (
    <Layout namePage="status" variant={LAYOUT.cms} guard={GUARDS.BACKOFFICE}>
      {page}
    </Layout>
  );
};

export async function getServerSideProps(context: GetServerSidePropsContext) {
  const messages = await getUserLocaleMessages(context, AdminStatus.messages);
  const setting = await get(env.NEXT_PUBLIC_CONFIG_CLIENT);

  const lifeCycleGroup = await prisma.lifeCycleGroup.findMany();

  const status = await prisma.lifeCycle.findMany({
    where: {
      active: true
    },
    orderBy: {
      order: 'asc'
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
      },
      LifeCycleGroup: true
    }
  });
  return {
    props: {
      messages,
      setting,
      status,
      lifeCycleGroup
    }
  };
}
