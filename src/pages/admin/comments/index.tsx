/* eslint-disable react-hooks/exhaustive-deps */
/* eslint-disable @typescript-eslint/no-unsafe-return */
import { type GetServerSidePropsContext } from 'next';
import { useEffect, useState, type ReactElement } from 'react';
import {
  DataGridPremium,
  type GridColDef,
  useKeepGroupedColumnsHidden,
  GridActionsCellItem,
  GridToolbarContainer,
  type GridRowSelectionModel,
  type GridFilterModel,
  getGridStringOperators,
  GridToolbarColumnsButton,
  GridToolbarFilterButton,
  GridToolbarDensitySelector
} from '@mui/x-data-grid-premium';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { useTranslations } from 'next-intl';
import { useGridApiRef } from '@mui/x-data-grid-premium';
import type { Comment } from '@prisma/client';
import { get } from '@vercel/edge-config';

import { GUARDS, LAYOUT } from '@/constants';
import Layout from '@/layout';
import { api } from '@/utils/api';
import { getUserLocaleMessages } from '@/utils/messages';
import FormDialogDelete from '@/components/ui-component/ModalsMassActions/ModalDelete';
import LangDataGrid from '@/utils/lang-datagrid/langDataGrid';
import { env } from '@/env.mjs';
import ExportButtonComment from '@/components/admin/comments/ExportData';
import useUserLanguage from '@/hooks/useUserLanguage';
import { type CustomGridFilterModel, convertRowIdsToStrings } from '../ideas';
import Admin from '..';

export type FullComment = Comment & {
  user: {
    id: string;
    email: string | null;
  };
  idea: {
    id: string;
    title: string;
  };
};

const AdminComments = () => {
  const apiRef = useGridApiRef();
  const langUser = useUserLanguage();
  const deleteFn = api.comment.delete.useMutation();
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const localeText = LangDataGrid();
  const t = useTranslations('AdminComments');

  const id = router.query.id;

  const getDefaultFilters = () => {
    const defaultFilters = [];

    if (id) {
      defaultFilters.push({
        field: 'id',
        operator: 'equals' as const,
        value: id as string
      });
    }

    return defaultFilters;
  };

  useEffect(() => {
    const defaultFilters = getDefaultFilters();
    if (defaultFilters.length > 0) {
      setFilterModel((prevModel) => ({
        ...prevModel,
        items: defaultFilters
      }));
    }
  }, [id]);

  const [paginationModel, setPaginationModel] = useState({
    pageSize: 20,
    page: 0
  });

  const [filterModel, setFilterModel] = useState<CustomGridFilterModel>({
    items: [],
    logicOperator: 'and'
  });

  const { data, isLoading } = api.comment.getAllInAdmin.useQuery({
    paginationModel,
    filterModel
  });

  const { comments } = data ? data : { comments: [] };

  const [idRows, setIdRows] = useState<string[]>([]);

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

  const doDelete = (commentId: string, ideaId: string) => {
    if (window.confirm(t('Delete'))) {
      setLoading(true);
      deleteFn
        .mutateAsync({ commentId, ideaId })
        .then(() => {
          router.reload();
        })
        .catch((err) => {
          console.error(err);
        })
        .finally(() => {
          setLoading(false);
        });
    }
  };

  const columns: GridColDef<FullComment>[] = [
    {
      field: 'id',
      headerName: 'ID',
      filterOperators: getGridStringOperators().filter((operator) => operator.value !== 'isAnyOf'),
      width: 200,
      pinnable: true
    },
    { field: 'body', headerName: t('Comment'), width: 200 },
    {
      field: 'idea.title',
      headerName: t('idea'),
      filterOperators: getGridStringOperators().filter((operator) => operator.value !== 'isAnyOf'),
      width: 200,
      renderCell(params) {
        const idea = params.row;
        return (
          <Link href={`/ideas/${idea.id}/view`} className={'hover:text-secondary'}>
            {params.value}
          </Link>
        );
      },
      valueGetter(params) {
        const idea = params.row.idea;
        return idea?.title;
      }
    },
    {
      field: 'user.email',
      headerName: t('user'),
      filterOperators: getGridStringOperators().filter((operator) => operator.value !== 'isAnyOf'),
      width: 200,
      valueGetter(params) {
        const user = params.row.user;
        return user.email;
      }
    },
    {
      field: 'isContribution',
      headerName: t('isContribution'),
      type: 'boolean',
      valueGetter(params) {
        const Contribution = params.value as string;
        return Contribution;
      }
    },
    {
      field: 'actions',
      type: 'actions',
      headerName: t('actions'),
      getActions: (params) => {
        return [
          <GridActionsCellItem
            showInMenu
            key={'delete'}
            label={t('Delete')}
            onClick={() => {
              doDelete(params.id as string, params.row.idea.id);
            }}
          />
        ];
      }
    }
  ];

  const CustomToolbar = () => {
    return (
      <GridToolbarContainer>
        <GridToolbarColumnsButton />
        <GridToolbarFilterButton />
        <GridToolbarDensitySelector />
        <ExportButtonComment langUser={langUser} t={t} />
        <div>
          <FormDialogDelete idsSelect={idRows} type="COMM" />
        </div>
      </GridToolbarContainer>
    );
  };

  const handleGetSelectedIds = (selectionModel: GridRowSelectionModel) => {
    setIdRows(convertRowIdsToStrings(selectionModel));
  };

  return (
    <div className=" h-[700px] min-h-fit w-full bg-white sm:h-[500px]">
      <DataGridPremium
        apiRef={apiRef}
        localeText={localeText}
        rows={comments}
        columns={columns}
        initialState={initialState}
        pagination
        paginationModel={paginationModel}
        onPaginationModelChange={setPaginationModel}
        rowCount={data?.totalComments ?? 0}
        paginationMode="server"
        loading={loading || isLoading}
        checkboxSelection
        onRowSelectionModelChange={handleGetSelectedIds}
        slotProps={{
          filterPanel: { sx: { maxWidth: '90vw' } }
        }}
        slots={{ toolbar: CustomToolbar }}
        filterModel={filterModel as GridFilterModel}
        onFilterModelChange={(newFilterModel) => setFilterModel(newFilterModel as CustomGridFilterModel)}
      />
    </div>
  );
};

export default AdminComments;
AdminComments.messages = ['AdminComments', 'modalDeleteMass', ...Admin.messages, ...Layout.messages];
AdminComments.getLayout = function getLayout(page: ReactElement) {
  return (
    <Layout namePage="comments" variant={LAYOUT.cms} guard={GUARDS.BACKOFFICE}>
      {page}
    </Layout>
  );
};

export async function getServerSideProps(context: GetServerSidePropsContext) {
  const messages = await getUserLocaleMessages(context, AdminComments.messages);
  const setting = await get(env.NEXT_PUBLIC_CONFIG_CLIENT);

  return {
    props: {
      messages,
      setting
    }
  };
}
