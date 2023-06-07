import { GUARDS, LAYOUT } from '@/constants';
import Layout from '@/layout';
import { DataGridPremium, type GridColDef, useKeepGroupedColumnsHidden, GridActionsCellItem } from '@mui/x-data-grid-premium';
import { getUserLocaleMessages } from '@/utils/messages';
import { type GetServerSidePropsContext } from 'next';
import { useState, type ReactElement } from 'react';
import Admin from '..';
import { useGridApiRef } from '@mui/x-data-grid-premium';
import Toolbar from '@/components/ui-component/Table/Toolbar';
import { prisma } from '@/server/db';
import type { IdeaToLanguage, Language } from '@prisma/client';
import useLocalizeOrDefault from '@/hooks/useLocalizeOrDefault';
import RevisionModal, { type FullIdea } from './RevisionModal';
import StarHalfIcon from '@mui/icons-material/StarHalf';
import ShieldIcon from '@mui/icons-material/Shield';
import useAverageIdeaRevisions from '@/hooks/useAverageIdeaRevisions';
import { api } from '@/utils/api';
import { Chip } from '@mui/material';
import { pickColorBasedOnBackground } from '@/utils/color';

const AdminExpertArea = ({ ideas }: { ideas: FullIdea[] }) => {
  const [open, setOpen] = useState(false);
  const [stateIdeas, setStateIdeas] = useState(ideas)
  const { data: user, isLoading: isLoadingUser } = api.users.me.useQuery();
  const [evaluatingIdea, setEvaluatingIdea] = useState<string | null>(null);
  const calcAverage = useAverageIdeaRevisions();

  const updateIdea = (idea: FullIdea) => {
    console.log(idea, stateIdeas);
    setStateIdeas((prev) => prev.map((id) => id.id === idea.id ? idea : id))
  }

  const evaluations = {
    data: [],
    isLoading: false
  };
  const apiRef = useGridApiRef();
  const formatter = new Intl.DateTimeFormat('es-ES', { dateStyle: 'long', timeStyle: 'medium' });

  const initialState = useKeepGroupedColumnsHidden({
    apiRef,
    initialState: {
      columns: {
        orderedFields: ['createdAt']
      },
      pinnedColumns: {
        left: ['__check__', 'id']
      }
    }
  });

  const localize = useLocalizeOrDefault();

  const evaluateIdea = (id: string) => {
    setEvaluatingIdea(id);
    setOpen(true);
  };

  const columns: GridColDef<FullIdea>[] = [
    { field: 'id', headerName: 'ID', width: 100, filterable: false, pinnable: true },
    {
      field: 'title',
      headerName: 'Titulo',
      width: 300,
      filterable: false,
      pinnable: true,
      renderCell(params) {
        return localize<IdeaToLanguage & { language: Language }>(params.row).title;
      }
    },
    {
      field: 'category',
      headerName: 'Categoría',
      filterable: false,
      pinnable: true,
      renderCell(params) {
        return (
          <Chip
            label={params.row.category.name}
            style={{ backgroundColor: params.row.category.color, color: pickColorBasedOnBackground(params.row.category.color) }}
          />
        );
      }
    },
    {
      field: 'status',
      headerName: 'Estado',
      filterable: false,
      pinnable: true,
      renderCell(params) {
        return params.row.status.name;
      }
    },
    {
      field: 'createdAt',
      headerName: 'Created at',
      filterable: true,
      renderCell(params) {
        return formatter.format(params.row.createdAt);
      }
    },
    {
      field: 'updatedAt',
      headerName: 'Updated at',
      filterable: true,
      renderCell(params) {
        return formatter.format(params.row.updatedAt);
      }
    },
    {
      field: 'averageViability',
      align: 'center',
      headerAlign: 'center',
      renderHeader() {
        return <StarHalfIcon />;
      },
      renderCell(params) {
        const { viabilityAverage } = calcAverage(params.row);
        return !isNaN(viabilityAverage) ? viabilityAverage : 0;
      }
    },
    {
      field: 'averageTech',
      align: 'center',
      headerAlign: 'center',
      renderHeader() {
        return <ShieldIcon />;
      },
      renderCell(params) {
        const { techAverage } = calcAverage(params.row);
        return !isNaN(techAverage) ? techAverage : 0;
      }
    },
    {
      field: 'actions',
      headerName: 'Actions',
      type: 'actions',
      getActions(params) {
        if (!user?.categories.find((c) => c.id === params.row.categoryId)) {
          return [];
        }
        return [
          <GridActionsCellItem
            showInMenu
            key={'evaluate'}
            label="Evaluate"
            onClick={() => {
              evaluateIdea(params.row.id);
            }}
          />
        ];
      }
    }
  ];

  return (
    <>
      <div className="h-full min-h-fit w-full bg-white" style={{ height: 800 }}>
        <DataGridPremium
          apiRef={apiRef}
          rows={stateIdeas ?? []}
          loading={evaluations.isLoading || isLoadingUser}
          columns={columns}
          initialState={initialState}
          pagination
          checkboxSelection
          columnVisibilityModel={{
            state: false
          }}
          components={{ Toolbar: Toolbar }}
        />
      </div>
      <RevisionModal open={open} evaluatingIdea={evaluatingIdea} setOpen={setOpen} updateIdea={updateIdea}/>
    </>
  );
};

export default AdminExpertArea;
AdminExpertArea.messages = ['AdminExpertArea', ...Admin.messages, ...Layout.messages];
AdminExpertArea.getLayout = function getLayout(page: ReactElement) {
  return <Layout variant={LAYOUT.cms} guard={GUARDS.BACKOFFICE}>{page}</Layout>;
};

export async function getServerSideProps(context: GetServerSidePropsContext) {
  const messages = await getUserLocaleMessages(context, AdminExpertArea.messages);

  const ideas = await prisma.idea.findMany({
    include: {
      ideaInfo: {
        include: {
          language: true
        }
      },
      status: true,
      category: true,
      revisions: {
        include: {
          expertField: {
            include: {
              questions: {
                include: {
                  form: true
                }
              }
            }
          }
        }
      }
    }
  });

  return {
    props: {
      messages,
      ideas: ideas.map((idea) => {
        return {
          ...idea,
          createdAt: idea.createdAt.getTime(),
          updatedAt: idea.updatedAt.getTime(),
          revisions: idea.revisions.map((r) => ({ ...r, createdAt: r.createdAt.getTime() }))
        };
      })
    }
  };
}
