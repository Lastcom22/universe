import { GUARDS, LAYOUT } from '@/constants';
import Layout from '@/layout';
import {
  DataGridPremium,
  GridActionsCellItem,
  useKeepGroupedColumnsHidden,
  type GridColDef,
  type GridValueGetterParams,
  GridToolbarContainer,
  GridToolbar,
  type GridRowSelectionModel,
  GridToolbarQuickFilter
} from '@mui/x-data-grid-premium';
import { getUserLocaleMessages } from '@/utils/messages';
import { type GetServerSidePropsContext } from 'next';
import { useState, type ReactElement } from 'react';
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
import { convertRowIdsToStrings, stripHtml } from '../ideas';
import { api } from '@/utils/api';
import LangDataGrid from '@/utils/lang-datagrid/langDataGrid';
import { env } from '@/env.mjs';
import { get } from '@vercel/edge-config';
import DateTimeFormat from '@/utils/dates/DateTimeFormat';
import useUserLanguage from '@/hooks/useUserLanguage';

export type FullUser = User & {
  role: Role;
  ideas: Idea[];
  Comment: Comment[];
  valueExtraFields: ValueExtraField[];
  HistoricVoted: HistoricVoted[];
  categories: Category[];
  details: (UserDetails & { cities?: Cities & { Countries: Countries } }) | null;
};

const AdminUsers = ({ users, userExtraFields }: { users: FullUser[]; userExtraFields: UserExtraField[] }) => {
  const apiRef = useGridApiRef();
  const t = useTranslations('AdminUsers');
  const router = useRouter();
  const langUser = useUserLanguage();
  const localeText = LangDataGrid();
  const { state } = router.query as { state: string | undefined };

  const { data: role } = api.role.getAll.useQuery();

  const filterUser = (state: string, users: FullUser[]) => {
    switch (state) {
      case 'confirmed':
        return users.filter((user) => user.confirmed);
      case 'noConfirmed':
        return users.filter((user) => !user.confirmed);
      case 'anonymous':
        return users.filter((user) => user.anonymous);
      case 'blocked':
        return users.filter((user) => user.isBlocked);
      case 'withSpecialRoles':
        return users.filter((user) => user.role?.name && user.role.name !== 'USER');
      default:
        return users;
    }
  };

  const filteredUsers = filterUser(state || '', users);

  const initialState = useKeepGroupedColumnsHidden({
    apiRef,
    initialState: {
      columns: {
        columnVisibilityModel: {
          CommentResivid: false,
          comments: false,
          emailVerified: false,
          votedRecivid: false,
          voted: false,
          totalKarma: false,
          city: false,
          country: false,
          updatedAt: false,
          expert: false,
          lastName: false,
          name: false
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
    field: `extraField-${field.id}`,
    headerName: field.title,
    width: 100,
    filterable: true,
    valueGetter: (params: GridValueGetterParams<FullUser>) => {
      const userExtra = params.row.valueExtraFields.find((f) => f.userExtraFieldId === field.id);
      return stripHtml(userExtra?.value ?? '');
    }
  }));

  const columns: GridColDef<FullUser>[] = [
    { field: 'id', headerName: 'ID', width: 240 },
    {
      field: 'fullName',
      headerName: t('username'),
      width: 300,
      valueGetter(params: GridValueGetterParams<User>) {
        return `${params.row.name ?? ''}`;
      }
    },
    {
      field: 'ideas',
      type: 'number',
      renderHeader() {
        return <LightbulbIcon />;
      },
      valueGetter(params) {
        return params.row.ideas.length;
      }
    },
    {
      field: 'createdAt',
      width: 250,
      headerName: t('grid.createdAt'),
      type: 'Date',
      valueGetter(params) {
        return DateTimeFormat(new Date(params.value as unknown as number), langUser[1]);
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
      field: 'role',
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
      field: 'name',
      width: 150,
      headerName: t('grid.name'),
      type: 'string',
      filterable: false,
      valueGetter(params) {
        const name = params.row.details?.firstName ?? '';
        return name;
      }
    },
    {
      field: 'lastName',
      width: 150,
      filterable: false,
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
        return DateTimeFormat(new Date(params.value as unknown as number), langUser[1]);
      }
    },
    {
      field: 'emailVerified',
      width: 250,
      filterable: false,
      headerName: t('grid.emailVerified'),
      type: 'Date',
      valueGetter(params) {
        return DateTimeFormat(new Date(params.value as unknown as number), langUser[1]);
      }
    },
    {
      field: 'country',
      width: 150,
      filterable: false,
      headerName: t('grid.country'),
      type: 'string',
      valueGetter(params) {
        const country = params.row.details?.cities?.Countries.name ?? '';
        return country;
      }
    },
    {
      field: 'city',
      width: 150,
      filterable: false,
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
        const voted = params.row.HistoricVoted.length ?? 0;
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
        const votedRecivid = params.row.ideas.reduce((acc, elem) => acc + elem.totalVotes, 0) ?? 0;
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
        const comments = params.row.Comment.length ?? 0;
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
        const CommentResivid = params.row.ideas.reduce((acc, elem) => acc + elem.totalComments, 0) ?? 0;
        return CommentResivid;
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
          <GridToolbar />
          <div>
            <FormDialogUsers idsSelect={idRows} />
          </div>
        </GridToolbarContainer>
        <GridToolbarQuickFilter />
      </div>
    );
  };

  return (
    <>
      <div className="h-[700px] min-h-fit w-full bg-white sm:h-[500px]">
        <DataGridPremium
          apiRef={apiRef}
          rows={filteredUsers ?? []}
          localeText={localeText}
          columns={columns}
          initialState={initialState}
          pagination
          checkboxSelection
          components={{ Toolbar: CustomToolbar }}
          componentsProps={{
            filterPanel: { sx: { maxWidth: '90vw' } }
          }}
          onRowSelectionModelChange={handleGetSelectedIds}
        />
      </div>
    </>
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
  const users = await prisma.user.findMany({
    include: {
      role: true,
      valueExtraFields: true,
      ideas: {
        where: {
          active: true,
          state: 'PUBLISHED'
        }
      },
      Comment: {
        where: {
          active: true,
          isContribution: false,
          type: 'IDEA',
          idea: {
            active: true
          }
        }
      },
      HistoricVoted: {
        where: {
          idea: {
            active: true
          }
        }
      },
      categories: true,
      details: {
        include: {
          cities: {
            include: {
              Countries: true
            }
          }
        }
      }
    }
  });

  const userExtraFields = await prisma.userExtraField.findMany();

  return {
    props: {
      messages,
      setting,
      userExtraFields: userExtraFields.map((extra) => ({
        ...extra,
        updatedAt: extra.updatedAt.getTime(),
        createdAt: extra.createdAt.getTime()
      })),
      users: users.map((u) => ({
        ...u,
        valueExtraFields: u.valueExtraFields.map((valueExtra) => ({
          ...valueExtra,
          createdAt: valueExtra.createdAt.getTime(),
          updatedAt: valueExtra.updatedAt.getTime()
        })),
        Comment: u.Comment.map((comm) => ({
          ...comm,
          createdAt: comm.createdAt.getTime()
        })),
        categories: u.categories.map((c) => ({
          ...c,
          createdAt: c.createdAt.getTime()
        })),
        HistoricVoted: u.HistoricVoted.map((h) => ({
          ...h,
          createdAt: h.createdAt.getTime()
        })),
        emailVerified: u.emailVerified?.getTime() ?? null,
        passwordUpdatedAt: u.passwordUpdatedAt?.getTime() ?? null,
        createdAt: u.createdAt.getTime(),
        updatedAt: u.updatedAt.getTime(),
        ideas: u.ideas.map((i) => ({
          ...i,
          createdAt: i.createdAt.getTime(),
          updatedAt: i.updatedAt.getTime()
        }))
      }))
    }
  };
}
