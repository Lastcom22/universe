/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-return */
/* eslint-disable react-hooks/exhaustive-deps */
import { GUARDS, LAYOUT } from '@/constants';
import Layout from '@/layout';
import {
  DataGridPremium,
  type GridColDef,
  useKeepGroupedColumnsHidden,
  GridActionsCellItem,
  GridToolbarContainer,
  GridToolbar
} from '@mui/x-data-grid-premium';
import { getUserLocaleMessages } from '@/utils/messages';
import { type GetServerSidePropsContext } from 'next';
import { useState, type ReactElement, useEffect } from 'react';
import Admin from '..';
import { useGridApiRef } from '@mui/x-data-grid-premium';
import { prisma } from '@/server/db';
import { useRouter } from 'next/router';
import type { Category, IdeaToLanguage, Language, LifeCycle } from '@prisma/client';
import useLocalizeOrDefault from '@/hooks/useLocalizeOrDefault';
import RevisionModal, { type FullIdea } from '@/components/ui-component/Admin/ExpertArea/RevisionModal';
import StarHalfIcon from '@mui/icons-material/StarHalf';
import ShieldIcon from '@mui/icons-material/Shield';
import ThumbUpOffAltIcon from '@mui/icons-material/ThumbUpOffAlt';
import ChatBubbleOutlineIcon from '@mui/icons-material/ChatBubbleOutline';
import useAverageIdeaRevisions from '@/hooks/useAverageIdeaRevisions';
import { api } from '@/utils/api';
import { Chip, Button } from '@mui/material';
import { pickColorBasedOnBackground } from '@/utils/color';
import { useTranslations } from 'next-intl';
import ManageSilimarIdea from '@/components/ui-component/Admin/ExpertArea/ManageSimilarIdea';

const AdminExpertArea = ({ ideas, categories, status }: { ideas: FullIdea[]; categories: Category[]; status: LifeCycle[] }) => {
  const router = useRouter();

  const [open, setOpen] = useState(false);
  const [openManger, setOpenManager] = useState(false);
  const [stateIdeas, setStateIdeas] = useState(ideas);
  const { data: user, isLoading: isLoadingUser } = api.users.me.useQuery();
  const [evaluatingIdea, setEvaluatingIdea] = useState<string | null>(null);
  const [managerIdea, setManagerIdea] = useState<string | null>(null);
  const calcAverage = useAverageIdeaRevisions();

  const updateIdea = (idea: FullIdea) => {
    setStateIdeas((prev) => prev.map((id) => (id.id === idea.id ? idea : id)));
  };
  const similarFilter = router.query.search;
  useEffect(() => {
    if (similarFilter && similarFilter === 'true') {
      setStateIdeas(ideas.filter((x) => x.reportDuplicate));
    } else {
      setStateIdeas(ideas);
    }
  }, [router.query.search, ideas]);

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
        left: ['__check__']
      }
    }
  });

  const localize = useLocalizeOrDefault();

  const evaluateIdea = (id: string) => {
    setEvaluatingIdea(id);
    setOpen(true);
  };

  const ManagerIdea = (id: string) => {
    setManagerIdea(id);
    setOpenManager(true);
  };

  const t = useTranslations('AdminExpertArea');
  const ttitle = t('grid.title');
  const tcategory = t('grid.category');
  const tstatus = t('grid.status');
  const tcreatedAt = t('grid.createdAt');
  const tupdatedAt = t('grid.updatedAt');
  const tactions = t('grid.actions');

  const columns: GridColDef<FullIdea>[] = [
    { field: 'id', headerName: 'ID', headerClassName: 'text-blue-500', width: 100, filterable: false, pinnable: true },
    {
      field: 'title',
      headerName: ttitle,
      headerClassName: 'text-blue-500',
      width: 300,
      pinnable: true,
      valueGetter(params) {
        return localize<IdeaToLanguage & { language: Language }>(params.row)?.title ?? '';
      }
    },
    {
      field: 'category',
      headerName: tcategory,
      headerClassName: 'text-blue-500',
      width: 120,
      pinnable: true,
      type: 'singleSelect',
      valueOptions() {
        return categories.map((category)=> category.name) ?? []
      },
      renderCell(params) {
        return (
          <Chip
            label={params.row.category.name}
            style={{ backgroundColor: params.row.category.color, color: pickColorBasedOnBackground(params.row.category.color) }}
          />
        );
      },
      valueGetter(params) {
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
      field: 'totalVotes',
      align: 'center',
      headerClassName: 'text-blue-500',
      headerAlign: 'center',
      width: 20,
      type: 'number',
      renderHeader() {
        return <ThumbUpOffAltIcon fontSize="small" />;
      }
    },
    {
      field: 'totalComments',
      align: 'center',
      type: 'number',
      headerClassName: 'text-blue-500',
      headerAlign: 'center',
      width: 20,
      renderHeader() {
        return <ChatBubbleOutlineIcon fontSize="small" />;
      }
    },
    {
      field: 'status',
      headerClassName: 'text-blue-500',
      headerName: tstatus,
      pinnable: true,
      type: 'singleSelect',
      valueOptions() {
        return status.map((status)=> status.name) ?? []
      },
      valueGetter(params) {
        return params.row.status.name;
      }
    },
    {
      field: 'createdAt',
      headerClassName: 'text-blue-500',
      headerName: tcreatedAt,
      filterable: true,
      width: 200,
      valueGetter(params) {
        return formatter.format(params.row.createdAt);
      }
    },
    {
      field: 'updatedAt',
      headerClassName: 'text-blue-500',
      headerName: tupdatedAt,
      filterable: true,
      width: 200,
      valueGetter(params) {
        return formatter.format(params.row.updatedAt);
      }
    },
    {
      field: 'actions',
      headerClassName: 'text-blue-500',
      headerName: tactions,
      headerAlign: 'center',
      type: 'actions',
      getActions(params) {
        const isExpertContest = user?.contests.find((cont)=> params.row.ideaToContest && params.row.ideaToContest?.some((ideaCont)=> ideaCont.contestId === cont.id ));
        const isExpertCategory = user?.categories.find(
          (c) => (c.id === params.row.categoryId) && params.row.ideaToContest && params.row.ideaToContest?.length <= 0
        );
        if (isExpertCategory || isExpertContest) {
          return [
            <GridActionsCellItem
              showInMenu
              key={'evaluate'}
              label={t('grid.evaluate')}
              onClick={() => {
                evaluateIdea(params.row.id);
              }}
            />,
            <GridActionsCellItem
              showInMenu
              key={'anotherAction'}
              label={t('grid.ideasSimilares')}
              onClick={() => {
                ManagerIdea(params.row.id);
              }}
            />
          ];
        } else {
          return [
            <GridActionsCellItem
              showInMenu
              key={'anotherAction'}
              label={t('grid.ideasSimilares')}
              onClick={() => {
                ManagerIdea(params.row.id);
              }}
            />
          ];
        }
      }
    }
  ];
  const handleButtonClick = () => {
    if (similarFilter && similarFilter === 'true') {
      router.push({ pathname: router.pathname, query: undefined }).catch((err) => console.log(err));
    } else {
      router.push({ pathname: router.pathname, query: { search: 'true' } }).catch((err) => console.log(err));
    }
  };

  const CustomToolbar = () => {
    return (
      <GridToolbarContainer>
        <GridToolbar />
        <div>
          <Button variant="text" className={`${similarFilter ? 'text-orange-500' : ''}`} onClick={handleButtonClick}>
            {t('grid.btnFilter')}
          </Button>
        </div>
      </GridToolbarContainer>
    );
  };

  return (
    <>
      <div className="h-[700px] min-h-fit w-full bg-white sm:h-[500px]">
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
          components={{ Toolbar: CustomToolbar }}
        />
      </div>
      <RevisionModal open={open} evaluatingIdea={evaluatingIdea} setOpen={setOpen} updateIdea={updateIdea} />
      <ManageSilimarIdea open={openManger} evaluatingIdea={managerIdea} setOpen={setOpenManager} updateIdea={updateIdea} />
    </>
  );
};

export default AdminExpertArea;
AdminExpertArea.messages = ['AdminExpertArea', 'FormatRelativeDate', ...Admin.messages, ...Layout.messages];
AdminExpertArea.getLayout = function getLayout(page: ReactElement) {
  return (
    <Layout variant={LAYOUT.cms} guard={GUARDS.EXPERT}>
      {page}
    </Layout>
  );
};

export async function getServerSideProps(context: GetServerSidePropsContext) {
  const messages = await getUserLocaleMessages(context, AdminExpertArea.messages);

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
      active: true,
      state: 'PUBLISHED'
    },
    include: {
      ideaInfo: {
        include: {
          language: true
        }
      },
      status: true,
      ideaToContest: {
        include: {
          contest: true
        }
      },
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
          ideaToContest: idea.ideaToContest.map((toContest) => ({
            ...toContest,
            contest: {
              ...toContest.contest,
              deliberationDate: toContest.contest.deliberationDate?.getTime() ?? null,
              endDate: toContest.contest.endDate.getTime(),
              startDate: toContest.contest.startDate.getTime(),
              voteDate: toContest.contest.voteDate?.getDate() ?? null
            }
          })),
          category: {
            ...idea.category,
            createdAt: idea.category.createdAt.getTime()
          },
          createdAt: idea.createdAt.getTime(),
          updatedAt: idea.updatedAt.getTime(),
          revisions: idea.revisions.map((r) => ({ ...r, createdAt: r.createdAt.getTime() }))
        };
      }),
      categories: categories.map((cat)=> ({
        ...cat,
        createdAt: cat.createdAt.getTime()
      })),
      status
    },
  };
}
