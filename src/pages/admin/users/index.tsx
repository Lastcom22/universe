/* eslint-disable react-hooks/exhaustive-deps */
import { GUARDS, LAYOUT } from '@/constants';
import { format } from 'date-fns';
import Layout from '@/layout';
import {
  DataGridPremium,
  GridActionsCellItem,
  useKeepGroupedColumnsHidden,
  type GridColDef,
  type GridValueGetterParams,
  GridToolbarContainer,
  type GridRowSelectionModel,
  GridToolbarQuickFilter,
  type GridFilterModel,
  getGridStringOperators,
  GridToolbarColumnsButton,
  GridToolbarFilterButton,
  GridToolbarDensitySelector
} from '@mui/x-data-grid-premium';
import { getUserLocaleMessages } from '@/utils/messages';
import { type GetServerSidePropsContext } from 'next';
import { useEffect, useState, type ReactElement } from 'react';
import { useGridApiRef } from '@mui/x-data-grid-premium';
import Admin from '..';
import type {
  Category,
  Cities,
  Comment,
  Countries,
  HistoricVoted,
  Idea,
  Role,
  User,
  UserDetails,
  UserExtraField,
  ValueExtraField
} from '@prisma/client';
import { prisma } from '@/server/db';
import LightbulbIcon from '@mui/icons-material/Lightbulb';
import { useRouter } from 'next/router';
import { useTranslations } from 'next-intl';
import FormDialogUsers from '@/components/ui-component/ModalsMassActions/ModelUsers';
import { type CustomGridFilterModel, convertRowIdsToStrings, stripHtml } from '../ideas';
import { api } from '@/utils/api';
import LangDataGrid from '@/utils/lang-datagrid/langDataGrid';
import { env } from '@/env.mjs';
import { get } from '@vercel/edge-config';
import DateTimeFormat from '@/utils/dates/DateTimeFormat';
import useUserLanguage from '@/hooks/useUserLanguage';
import ExportButtonUser from '@/components/admin/user/ExportData';

export type FullUser = User & {
  role: Role;
  ideas: Idea[];
  Comment: Comment[];
  valueExtraFields: ValueExtraField[];
  HistoricVoted: HistoricVoted[];
  categories: Category[];
  details: (UserDetails & { cities?: Cities & { Countries: Countries } }) | null;
};

export type UserInAdmin = User & {
  role: Role | null;
  valueExtraFields: ValueExtraField[];
  details: (UserDetails & { cities?: (Cities & { Countries?: Countries | null }) | null }) | null;
  categories: Category[];
  totalIdeas: number;
  totalVoteInIdeas: number;
  totalCommentsInIdeas: number;
  _count: {
    Comment: number;
    HistoricVoted: number;
  };
};

const AdminUsers = ({ userExtraFields }: { userExtraFields: UserExtraField[] }) => {
  const apiRef = useGridApiRef();
  const t = useTranslations('AdminUsers');
  const router = useRouter();
  const langUser = useUserLanguage();
  const localeText = LangDataGrid();

  const [paginationModel, setPaginationModel] = useState({
    pageSize: 25,
    page: 0
  });

  const [filterModel, setFilterModel] = useState<CustomGridFilterModel>({
    items: [],
    logicOperator: 'and'
  });

  const { state } = router.query as { state: string | undefined };

  const { data: usersResult, isLoading } = api.users.getAllInAdmin.useQuery({
    paginationModel,
    filterModel
  });

  const { users } = usersResult ? usersResult : { users: [] };

  const { data: role } = api.role.getAll.useQuery();

  const getDefaultFilters = () => {
    const defaultFilters = [];

    if (state === 'confirmed') {
      defaultFilters.push({
        field: 'confirmed',
        operator: 'is' as const,
        value: 'true'
      });
    }

    if (state === 'noConfirmed') {
      defaultFilters.push({
        field: 'confirmed',
        operator: 'is' as const,
        value: 'false'
      });
    }
    if (state === 'anonymous') {
      defaultFilters.push({
        field: 'anonymous',
        operator: 'is' as const,
        value: 'true'
      });
    }
    if (state === 'blocked') {
      defaultFilters.push({
        field: 'isBlocked',
        operator: 'is' as const,
        value: 'true'
      });
    }
    if (state === 'withSpecialRoles') {
      defaultFilters.push({
        field: 'special.role',
        operator: 'is' as const,
        value: 'true'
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
  }, [state]);

  const initialState = useKeepGroupedColumnsHidden({
    apiRef,
    initialState: {
      columns: {
        columnVisibilityModel: {
          CommentResivid: false,
          comments: false,
          emailVerified: false,
          lastConnectionAt: false,
          votedRecivid: false,
          voted: false,
          totalKarma: false,
          city: false,
          updatedAt: false,
          expert: false,
          lastName: false,
          name: false,
          anonymous: false,
          isBlocked: false,
          ['special.role']: false
        }
      },
      pinnedColumns: {
        left: ['__check__']
      }
    }
  });

  const [idRows, setIdRows] = useState<string[]>([]);

  const redirect = (url: string) => () => {
    router.push(url).catch((err) => {
      console.error(err);
    });
  };

  const extraColumns = userExtraFields.map((field) => ({
    field: `extraField.${field.id}`,
    headerName: field.title,
    width: 100,
    filterable: true,
    valueGetter: (params: GridValueGetterParams<UserInAdmin>) => {
      const userExtra = params.row.valueExtraFields.find((f) => f.userExtraFieldId === field.id);
      return stripHtml(userExtra?.value ?? '');
    }
  }));

  const columns: GridColDef<UserInAdmin>[] = [
    {
      field: 'id',
      headerName: 'ID',
      filterOperators: getGridStringOperators().filter((operator) => operator.value !== 'isAnyOf'),
      width: 240
    },
    {
      field: 'username.name',
      headerName: t('username'),
      filterOperators: getGridStringOperators().filter((operator) => operator.value !== 'isAnyOf'),
      width: 300,
      valueGetter(params: GridValueGetterParams<User>) {
        return `${params.row.name ?? ''}`;
      }
    },
    {
      field: 'ideas.total',
      type: 'number',
      filterable: false,
      renderHeader() {
        return <LightbulbIcon />;
      },
      valueGetter(params) {
        return params.row.totalIdeas;
      }
    },
    {
      field: 'createdAt',
      width: 250,
      filterable: false,
      headerName: t('grid.createdAt'),
      type: 'Date',
      valueGetter(params) {
        return  DateTimeFormat(new Date(params.value as unknown as number), langUser[1]);
      }
    },
    {
      field: 'confirmed',
      headerName: t('titleVerified'),
      type: 'boolean',
      headerAlign: 'center',
      align: 'center',
      valueGetter(params) {
        return params.value as boolean;
      }
    },
    { field: 'email', headerName: 'Email', width: 250 },
    {
      field: 'role.name',
      headerName: t('role'),
      type: 'singleSelect',
      valueOptions() {
        return role?.map((rol) => rol.name) ?? [];
      },
      valueGetter(params) {
        return params.row.role?.name;
      }
    },
    {
      field: 'details.firstName',
      width: 150,
      filterOperators: getGridStringOperators().filter((operator) => operator.value !== 'isAnyOf'),
      headerName: t('grid.name'),
      type: 'string',
      filterable: true,
      valueGetter(params) {
        const name = params.row.details?.firstName ?? '';
        return name;
      }
    },
    {
      field: 'details.firstLastName',
      width: 150,
      filterable: true,
      filterOperators: getGridStringOperators().filter((operator) => operator.value !== 'isAnyOf'),
      headerName: t('grid.lastName'),
      type: 'string',
      valueGetter(params) {
        const firstLastName = params.row.details?.firstLastName ?? '';
        return firstLastName;
      }
    },
    {
      field: 'expert',
      width: 150,
      filterable: false,
      headerName: t('grid.expert'),
      type: 'string',
      valueGetter: (params) => {
        const categories = params.row.categories ?? [];
        const categoryNames = categories.map((c) => c.name).join(', ');
        return categoryNames;
      }
    },
    {
      field: 'updatedAt',
      width: 250,
      filterable: false,
      headerName: t('grid.updatedAt'),
      type: 'Date',
      valueGetter(params) {
        return params.value ? DateTimeFormat(new Date(params.value as unknown as number), langUser[1]) : "";
      }
    },
    {
      field: 'emailVerified',
      width: 250,
      filterable: false,
      headerName: t('grid.emailVerified'),
      type: 'Date',
      valueGetter(params) {
        return params.value ? DateTimeFormat(new Date(params.value as unknown as number), langUser[1]) : "";
      }
    },
    {
      field: 'lastConnectionAt',
      width: 250,
      filterable: false,
      headerName: t('grid.lastConnection'),
      type: 'Date',
      valueGetter(params) {
        return params.value
        ? DateTimeFormat(new Date(params.value as string), langUser[1])
        : "";
      }
    },
    {
      field: 'country.name',
      width: 150,
      filterOperators: getGridStringOperators().filter((operator) => operator.value !== 'isAnyOf'),
      headerName: t('grid.country'),
      type: 'string',
      valueGetter(params) {
        const country = params.row.details?.cities?.Countries?.name ?? '';
        return country;
      }
    },
    {
      field: 'city.name',
      width: 150,
      filterOperators: getGridStringOperators().filter((operator) => operator.value !== 'isAnyOf'),
      headerName: t('grid.city'),
      type: 'string',
      valueGetter(params) {
        const city = params.row.details?.cities?.name ?? '';
        return city;
      }
    },
    {
      field: 'totalKarma',
      width: 150,
      filterable: false,
      headerName: t('grid.totalKarma'),
      type: 'string',
      valueGetter(params) {
        const totalKarma = (params.value as number) ?? 0;
        return totalKarma;
      }
    },
    {
      field: 'voted',
      width: 150,
      filterable: false,
      headerName: t('grid.voted'),
      type: 'string',
      valueGetter(params) {
        const voted = params.row._count.HistoricVoted ?? 0;
        return voted;
      }
    },
    {
      field: 'votedRecivid',
      width: 150,
      filterable: false,
      headerName: t('grid.votedRecivid'),
      type: 'string',
      valueGetter(params) {
        const votedRecivid = params.row.totalVoteInIdeas;
        return votedRecivid;
      }
    },
    {
      field: 'comments',
      width: 150,
      filterable: false,
      headerName: t('grid.comments'),
      type: 'string',
      valueGetter(params) {
        const comments = params.row._count.Comment ?? 0;
        return comments;
      }
    },
    {
      field: 'CommentResivid',
      width: 150,
      filterable: false,
      headerName: t('grid.CommentResivid'),
      type: 'string',
      valueGetter(params) {
        const CommentResivid = params.row.totalCommentsInIdeas ?? 0;
        return CommentResivid;
      }
    },
    {
      field: 'anonymous',
      headerName: 'anonymous',
      type: 'boolean',
      headerAlign: 'center',
      align: 'center',
      valueGetter(params) {
        return params.value as boolean;
      }
    },
    {
      field: 'isBlocked',
      headerName: 'isBlocked',
      type: 'boolean',
      headerAlign: 'center',
      align: 'center',
      valueGetter(params) {
        return params.value as boolean;
      }
    },
    {
      field: 'special.role',
      headerName: 'Rol Especial',
      type: 'boolean',
      headerAlign: 'center',
      align: 'center',
      valueGetter(params) {
        return params.row.role?.name !== 'USER';
      }
    },
    ...extraColumns,
    {
      field: 'actions',
      type: 'actions',
      headerName: t('actions'),
      getActions(params) {
        return [<GridActionsCellItem showInMenu key={'view'} label={t('view')} onClick={redirect(`/admin/users/${params.id}/view`)} />];
      }
    }
  ];

  const handleGetSelectedIds = (selectionModel: GridRowSelectionModel) => {
    setIdRows(convertRowIdsToStrings(selectionModel));
  };

  const CustomToolbar = () => {
    return (
      <div className="flex justify-between">
        <GridToolbarContainer>
          <GridToolbarColumnsButton />
          <GridToolbarFilterButton />
          <GridToolbarDensitySelector />
          <ExportButtonUser langUser={langUser} t={t} userExtraFields={userExtraFields} />
          <div>
            <FormDialogUsers idsSelect={idRows} />
          </div>
        </GridToolbarContainer>
        <GridToolbarQuickFilter />
      </div>
    );
  };

  return (
    <div className="h-[700px] min-h-fit w-full bg-white sm:h-[500px]">
        <DataGridPremium
          apiRef={apiRef}
          rows={users ?? []}
          localeText={localeText}
          loading={isLoading}
          columns={columns}
          initialState={initialState}
          pagination
          paginationModel={paginationModel}
          onPaginationModelChange={setPaginationModel}
          rowCount={usersResult?.totalUser ?? 0}
          paginationMode="server"
          checkboxSelection
          slots={{ toolbar: CustomToolbar }}
          slotProps={{
            filterPanel: { sx: { maxWidth: '90vw' } }
          }}
          onRowSelectionModelChange={handleGetSelectedIds}
          filterModel={filterModel as GridFilterModel}
          onFilterModelChange={(newFilterModel) => setFilterModel(newFilterModel as CustomGridFilterModel)}
        />
      </div>
  );
};

export default AdminUsers;

AdminUsers.getLayout = function getLayout(page: ReactElement) {
  return (
    <Layout namePage="users" variant={LAYOUT.cms} guard={GUARDS.BACKOFFICE}>
      {page}
    </Layout>
  );
};

AdminUsers.messages = ['AdminUsers', ...Admin.messages, ...Layout.messages];

export async function getServerSideProps(context: GetServerSidePropsContext) {
  const messages = await getUserLocaleMessages(context, AdminUsers.messages);
  const setting = await get(env.NEXT_PUBLIC_CONFIG_CLIENT);

  const userExtraFields = await prisma.userExtraField.findMany({ orderBy: { position: 'asc' } });

  return {
    props: {
      messages,
      setting,
      userExtraFields: userExtraFields.map((extra) => ({
        ...extra,
        updatedAt: extra.updatedAt.getTime(),
        createdAt: extra.createdAt.getTime()
      }))
    }
  };
}
