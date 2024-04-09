/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
import { GUARDS, LAYOUT } from '@/constants';
import Layout from '@/layout';
import {
  DataGridPremium,
  type GridColDef,
  useKeepGroupedColumnsHidden,
  type GridValueFormatterParams,
  GridActionsCellItem,
  GridToolbar,
  GridToolbarContainer,
  type GridRowSelectionModel,
  type GridRowId
} from '@mui/x-data-grid-premium';
import { getUserLocaleMessages } from '@/utils/messages';
import { type GetServerSidePropsContext } from 'next';
import { useState, type ReactElement } from 'react';
import Admin from '..';
import React from 'react';
import { useGridApiRef } from '@mui/x-data-grid-premium';
import type { Category, IdeaToLanguage, Language, LifeCycle, User } from '@prisma/client';
import { IdeaState } from '@prisma/client';
import useLocalizeOrDefault from '@/hooks/useLocalizeOrDefault';
import { prisma } from '@/server/db';
import { useRouter } from 'next/router';
import { api } from '@/utils/api';
import { useTranslations } from 'next-intl';
import StarHalfIcon from '@mui/icons-material/StarHalf';
import ShieldIcon from '@mui/icons-material/Shield';
import ThumbUpOffAltIcon from '@mui/icons-material/ThumbUpOffAlt';
import ChatBubbleOutlineIcon from '@mui/icons-material/ChatBubbleOutline';
import useAverageIdeaRevisions from '@/hooks/useAverageIdeaRevisions';
import type { FullIdea } from '@/components/ui-component/Admin/ExpertArea/RevisionModal';
import FormDialog from '@/components/ui-component/ModalsMassActions/ModalIdeas';
import LangDataGrid from '@/utils/lang-datagrid/langDataGrid';
import { getServerAuthSession } from '@/server/auth';
import { env } from '@/env.mjs';
import { get } from '@vercel/edge-config';
import useUserLanguage from '@/hooks/useUserLanguage';
import DateTimeFormat from '@/utils/dates/DateTimeFormat';

export const convertRowIdsToStrings = (ids: GridRowId[]) => ids.map((id) => String(id));

const AdminIdeas = ({ ideas, categories, status }: { ideas: FullIdea[]; categories: Category[]; status: LifeCycle[] }) => {
  const langUser = useUserLanguage();
  const router = useRouter();
  const { state } = router.query as { state?: string };

  const deleteMutation = api.ideas.delete.useMutation();
  const apiRef = useGridApiRef();
  const translate = useLocalizeOrDefault();
  const localeText = LangDataGrid();

  const initialState = useKeepGroupedColumnsHidden({
    apiRef,
    initialState: {
      ...(state
        ? {
            filter: {
              filterModel: {
                items: [
                  {
                    field: 'state',
                    operator: 'is',
                    value: state.toLocaleUpperCase()
                  }
                ]
              }
            }
          }
        : {}),

      pinnedColumns: {
        left: ['__check__']
      }
    }
  });

  const doDelete = (id: string) => {
    deleteMutation
      .mutateAsync({ id: id })
      .then(() => router.reload())
      .catch((err) => console.log(err));
  };

  const redirect = (url: string) => () => {
    router.push(url).catch((err) => {
      console.error(err);
    });
  };

  const t = useTranslations('AdminExpertArea');
  const ttitle = t('grid.title');
  const tstatus = t('grid.status');

  const [idRows, setIdRows] = useState<string[]>([]);

  const calcAverage = useAverageIdeaRevisions();

  const columns: GridColDef<FullIdea>[] = [
    { field: 'id', headerName: 'ID', headerClassName: 'text-blue-500', width: 100, pinnable: true },
    {
      field: 'title',
      headerName: ttitle,
      headerClassName: 'text-blue-500',
      width: 300,
      pinnable: true,
      valueGetter(params) {
        const translated = translate<IdeaToLanguage & { language: Language }>(params.row);
        return translated.title;
      }
    },
    {
      field: 'state',
      headerClassName: 'text-blue-500',
      headerName: tstatus,
      pinnable: true,
      type: 'singleSelect',
      valueOptions() {
        return [
          { value: IdeaState.DRAFT, label: 'Draft' },
          { value: IdeaState.PUBLISHED, label: 'Published' },
          { value: IdeaState.DELETED, label: 'Deleted' }
        ];
      }
    },
    {
      field: 'createdBy',
      headerName: t('grid.createdBy'),
      headerClassName: 'text-blue-500',
      valueGetter(params: GridValueFormatterParams<User>) {
        return params.value.name;
      }
    },
    {
      field: 'category',
      headerName: t('grid.category'),
      headerClassName: 'text-blue-500',
      type: 'singleSelect',
      valueOptions() {
        return categories.map((category) => category.name) ?? [];
      },
      valueGetter(params: GridValueFormatterParams<Category>) {
        return params.value.name;
      }
    },
    {
      field: 'averageViability',
      align: 'center',
      headerClassName: 'text-blue-500',
      headerAlign: 'center',
      type: 'number',
      width: 20,
      renderHeader() {
        return <StarHalfIcon fontSize="small" />;
      },
      valueGetter(params) {
        const { viabilityAverage } = calcAverage(params.row);
        return !isNaN(viabilityAverage) ? viabilityAverage : 0;
      }
    },
    {
      field: 'averageTech',
      align: 'center',
      headerClassName: 'text-blue-500',
      headerAlign: 'center',
      type: 'number',
      width: 20,
      renderHeader() {
        return <ShieldIcon fontSize="small" />;
      },
      valueGetter(params) {
        const { techAverage } = calcAverage(params.row);
        return !isNaN(techAverage) ? techAverage : 0;
      }
    },
    {
      field: 'votes',
      align: 'center',
      headerClassName: 'text-blue-500',
      headerAlign: 'center',
      width: 20,
      type: 'number',
      renderHeader() {
        return <ThumbUpOffAltIcon fontSize="small" />;
      },
      valueGetter(params) {
        return params.row.totalVotes;
      }
    },
    {
      field: 'comments',
      align: 'center',
      headerClassName: 'text-blue-500',
      headerAlign: 'center',
      type: 'number',
      width: 20,
      renderHeader() {
        return <ChatBubbleOutlineIcon fontSize="small" />;
      },
      valueGetter(params) {
        return params.row.totalComments;
      }
    },
    {
      field: 'status',
      headerName: tstatus,
      headerClassName: 'text-blue-500',
      type: 'singleSelect',
      valueOptions() {
        return status.map((status) => status.name) ?? [];
      },
      valueGetter(params: GridValueFormatterParams<LifeCycle>) {
        return params.value.name;
      }
    },
    {
      field: 'createdAt',
      width: 250,
      headerName: t('grid.createdAt'),
      headerClassName: 'text-blue-500',
      type: 'Date',
      valueGetter(params) {
        return DateTimeFormat(new Date(params.value as unknown as number), langUser[1]);
      }
    },
    {
      field: 'actions',
      type: 'actions',
      headerClassName: 'text-blue-500',
      headerName: t('grid.actions'),
      getActions: (params) => {
        return [
          <GridActionsCellItem showInMenu key={'view'} label="View" onClick={redirect(`/admin/ideas/${params.id}`)} />,
          <GridActionsCellItem showInMenu key={'edit'} label="Edit" onClick={redirect(`/admin/ideas/${params.id}?edit`)} />,
          <GridActionsCellItem
            showInMenu
            key={'delete'}
            label="Delete"
            onClick={() => {
              doDelete(params.id as string);
            }}
          />
        ];
      }
    }
  ];

  const handleGetSelectedIds = (selectionModel: GridRowSelectionModel) => {
    setIdRows(convertRowIdsToStrings(selectionModel));
  };

  const CustomToolbar = () => {
    return (
      <GridToolbarContainer>
        <GridToolbar />
        <div>
          <FormDialog idsSelect={idRows} />
        </div>
      </GridToolbarContainer>
    );
  };
  return (
    <>
      <div className="h-[700px] min-h-fit w-full bg-white sm:h-[500px]">
        <DataGridPremium
          apiRef={apiRef}
          rows={ideas}
          localeText={localeText}
          columns={columns}
          initialState={initialState}
          pagination
          checkboxSelection
          rowCount={ideas.length}
          onRowSelectionModelChange={handleGetSelectedIds}
          componentsProps={{
            filterPanel: { sx: { maxWidth: '90vw' } }
          }}
          components={{ Toolbar: CustomToolbar }}
        />
      </div>
    </>
  );
};

export default AdminIdeas;
AdminIdeas.messages = ['AdminExpertArea', 'AdminIdeas', ...Admin.messages, ...Layout.messages];
AdminIdeas.getLayout = function getLayout(page: ReactElement) {
  return (
    <Layout namePage="ideas" variant={LAYOUT.cms} guard={GUARDS.BACKOFFICE}>
      {page}
    </Layout>
  );
};

export async function getServerSideProps(context: GetServerSidePropsContext) {
  const messages = await getUserLocaleMessages(context, AdminIdeas.messages);
  const userSession = await getServerAuthSession(context);
  const setting = await get(env.NEXT_PUBLIC_CONFIG_CLIENT);

  if (!userSession) {
    return {
      redirect: {
        permanent: false,
        destination: '/404'
      }
    };
  }

  const categories = await prisma.category.findMany({
    where: {
      active: true
    }
  });

  const status = await prisma.lifeCycle.findMany({
    where: {
      active: true
    }
  });

  const ideas = await prisma.idea.findMany({
    where: {
      active: true
    },
    orderBy: {
      createdAt: 'desc'
    },
    include: {
      ideaInfo: {
        include: {
          language: true
        }
      },
      createdBy: true,
      category: true,
      status: true,
      revisions: {
        include: {
          expertField: {
            include: {
              questions: true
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
      ideas: ideas.map((i) => ({
        ...i,
        category: {
          ...i.category,
          createdAt: i.category.createdAt.getTime()
        },
        createdAt: i.createdAt.getTime(),
        updatedAt: i.updatedAt.getTime(),
        createdBy: {
          ...i.createdBy,
          createdAt: i.createdAt.getTime(),
          updatedAt: i.updatedAt.getTime(),
          emailVerified: i.createdBy.emailVerified?.getTime() ?? null,
          passwordUpdatedAt: i.createdBy.passwordUpdatedAt?.getTime() ?? null
        },
        revisions: i.revisions.map((r) => ({
          ...r,
          createdAt: r.createdAt.getTime()
        }))
      })),
      categories: categories.map((cat) => ({
        ...cat,
        createdAt: cat.createdAt.getTime()
      })),
      status
    }
  };
}
