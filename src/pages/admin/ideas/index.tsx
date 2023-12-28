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
  type GridRowId,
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

export const convertRowIdsToStrings = (ids: GridRowId[]) => ids.map((id) => String(id));

const AdminIdeas = ({ ideas, totalIdeas }: { ideas: FullIdea[]; totalIdeas: number }) => {
  const deleteMutation = api.ideas.delete.useMutation();
  const apiRef = useGridApiRef();
  const translate = useLocalizeOrDefault();
  const router = useRouter();
  const initialState = useKeepGroupedColumnsHidden({
    apiRef,
    initialState: {
      pinnedColumns: {
        left: ['__check__']
      }
    }
  });

  const doDelete = (id: string) => {
    deleteMutation.mutateAsync({ id: id }).catch((err) => console.log(err));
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
    { field: 'id', headerName: 'ID', headerClassName: 'text-blue-500', width: 100, filterable: false, pinnable: true },
    {
      field: 'title',
      headerName: ttitle,
      headerClassName: 'text-blue-500',
      width: 300,
      filterable: false,
      pinnable: true,
      renderCell(params) {
        const translated = translate<IdeaToLanguage & { language: Language }>(params.row);
        return translated.title;
      }
    },
    {
      field: 'state',
      headerClassName: 'text-blue-500',
      headerName: tstatus,
      filterable: false,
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
      headerName: 'Creada por',
      headerClassName: 'text-blue-500',
      valueFormatter(params: GridValueFormatterParams<User>) {
        return params.value.name;
      }
    },
    {
      field: 'category',
      headerName: 'Categoría',
      headerClassName: 'text-blue-500',
      valueFormatter(params: GridValueFormatterParams<Category>) {
        return params.value.name;
      }
    },
    {
      field: 'averageViability',
      align: 'center',
      headerClassName: 'text-blue-500',
      headerAlign: 'center',
      width: 20,
      renderHeader() {
        return <StarHalfIcon fontSize="small" />;
      },
      renderCell(params) {
        const { viabilityAverage } = calcAverage(params.row);
        return !isNaN(viabilityAverage) ? viabilityAverage : 0;
      }
    },
    {
      field: 'averageTech',
      align: 'center',
      headerClassName: 'text-blue-500',
      headerAlign: 'center',
      width: 20,
      renderHeader() {
        return <ShieldIcon fontSize="small" />;
      },
      renderCell(params) {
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
      renderHeader() {
        return <ThumbUpOffAltIcon fontSize="small" />;
      },
      renderCell(params) {
        return params.row.totalVotes;
      }
    },
    {
      field: 'comments',
      align: 'center',
      headerClassName: 'text-blue-500',
      headerAlign: 'center',
      width: 20,
      renderHeader() {
        return <ChatBubbleOutlineIcon fontSize="small" />;
      },
      renderCell(params) {
        return params.row.totalComments;
      }
    },
    {
      field: 'status',
      headerName: 'Estado',
      headerClassName: 'text-blue-500',
      valueFormatter(params: GridValueFormatterParams<LifeCycle>) {
        return params.value.name;
      }
    },
    {
      field: 'createdAt',
      width: 250,
      headerName: 'Fecha de creación',
      headerClassName: 'text-blue-500',
      type: 'Date',
      valueGetter(params) {
        return new Date(params.value as unknown as number);
      }
    },
    {
      field: 'actions',
      type: 'actions',
      headerClassName: 'text-blue-500',
      headerName: 'Actions',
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
      <div className="min-h-fit w-full bg-white sm:h-[500px] h-[700px]" >
        <DataGridPremium
          apiRef={apiRef}
          rows={ideas}
          columns={columns}
          initialState={initialState}
          pagination
          checkboxSelection
          rowCount={totalIdeas}
          onRowSelectionModelChange={handleGetSelectedIds}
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
    <Layout variant={LAYOUT.cms} guard={GUARDS.BACKOFFICE}>
      {page}
    </Layout>
  );
};

export async function getServerSideProps(context: GetServerSidePropsContext) {
  const messages = await getUserLocaleMessages(context, AdminIdeas.messages);

  const ideas = await prisma.idea.findMany({
    where: {
      active: true,
      state: 'PUBLISHED'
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
            include:{
              questions: true
            }
          }
        }
      }
    }
  });

  const totalIdeas = await prisma.idea.count({ where: { active: true, state: 'PUBLISHED' } });

  return {
    props: {
      messages,
      ideas: ideas.map((i) => ({
        ...i,
        category: {
         ...i.category,
         createdAt: i.category.createdAt.getTime(),
        },
        createdAt: i.createdAt.getTime(),
        updatedAt: i.updatedAt.getTime(),
        createdBy: {
          ...i.createdBy,
          createdAt: i.createdAt.getTime(),
          updatedAt: i.updatedAt.getTime(),
          emailVerified: i.createdBy.emailVerified?.getTime() ?? null
        },
        revisions: i.revisions.map((r)=> ({
          ...r,
          createdAt: r.createdAt.getTime()
        }))
      })),
      totalIdeas
    }
  };
}
