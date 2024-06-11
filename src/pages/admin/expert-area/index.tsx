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
  GridToolbar,
  type GridValueGetterParams
} from '@mui/x-data-grid-premium';
import { getUserLocaleMessages } from '@/utils/messages';
import { type GetServerSidePropsContext } from 'next';
import { useState, type ReactElement, useEffect } from 'react';
import Admin from '..';
import { useGridApiRef } from '@mui/x-data-grid-premium';
import { prisma } from '@/server/db';
import { useRouter } from 'next/router';
import {
  RoleName,
  type UserExtraField,
  type Category,
  type Contest,
  type ContestToLanguage,
  type Language,
  type LifeCycle,
  type Room,
  type RoomToLanguage
} from '@prisma/client';
import useLocalizeOrDefault from '@/hooks/useLocalizeOrDefault';
import RevisionModal, { type FullIdea } from '@/components/ui-component/Admin/ExpertArea/RevisionModal';
import StarHalfIcon from '@mui/icons-material/StarHalf';
import ShieldIcon from '@mui/icons-material/Shield';
import ThumbUpOffAltIcon from '@mui/icons-material/ThumbUpOffAlt';
import ChatBubbleOutlineIcon from '@mui/icons-material/ChatBubbleOutline';
import useAverageIdeaRevisions from '@/hooks/useAverageIdeaRevisions';
import { api } from '@/utils/api';
import { Chip } from '@mui/material';
import { pickColorBasedOnBackground } from '@/utils/color';
import { useTranslations } from 'next-intl';
import ManageSilimarIdea from '@/components/ui-component/Admin/ExpertArea/ManageSimilarIdea';
import { getServerAuthSession } from '@/server/auth';
import LangDataGrid from '@/utils/lang-datagrid/langDataGrid';
import { env } from '@/env.mjs';
import { get } from '@vercel/edge-config';
import { type EdgeConfig } from '@/types/edge_config';
import useUserLanguage from '@/hooks/useUserLanguage';
import DateTimeFormat from '@/utils/dates/DateTimeFormat';

type ColumnVisibilityModel = Record<string, boolean>;

const AdminExpertArea = ({
  ideas,
  setting,
  categories,
  status,
  contest,
  room,
  userExtraFields
}: {
  ideas: FullIdea[];
  setting: EdgeConfig;
  categories: Category[];
  status: LifeCycle[];
  contest: (Contest & { contestInfo: (ContestToLanguage & { language: Language })[] })[];
  room: (Room & { roomInfo: (RoomToLanguage & { language: Language })[] })[];
  userExtraFields: UserExtraField[];
}) => {
  const router = useRouter();
  const langUser = useUserLanguage();

  const [open, setOpen] = useState(false);
  const localeText = LangDataGrid();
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
  const statusFilter = router.query.status;
  const evaluateIdeaQuery = router.query.evaluate as string;

  const evaluations = {
    data: [],
    isLoading: false
  };
  const apiRef = useGridApiRef();

  const extraColumnVisibility = userExtraFields.reduce((model, field) => {
    model[`extraField-${field.id}`] = false;
    return model;
  }, {} as ColumnVisibilityModel);

  const initialState = useKeepGroupedColumnsHidden({
    apiRef,
    initialState: {
      ...(statusFilter
        ? {
            filter: {
              filterModel: {
                items: [
                  {
                    field: 'status',
                    operator: 'is',
                    value: statusFilter
                  }
                ]
              }
            }
          }
        : {}),
      ...(similarFilter
        ? {
            filter: {
              filterModel: {
                items: [
                  {
                    field: 'reportDuplicate',
                    operator: 'is',
                    value: 'true'
                  }
                ]
              }
            }
          }
        : {}),
      columns: {
        orderedFields: ['createdAt'],
        columnVisibilityModel: {
          revisions: false,
          ideaToContest: false,
          Room: false,
          reportDuplicate: false,
          createdBy: false,
          description: false,
          tag: false,
          totalViews: false,
          totalContributions: false,
          commentsExpert: false,
          ...extraColumnVisibility
        }
      },
      pinnedColumns: {
        left: ['__check__']
      }
    }
  });

  useEffect(() => {
    if (evaluateIdeaQuery) {
      setEvaluatingIdea(evaluateIdeaQuery);
      setOpen(true);
    }
  }, []);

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

  const extraColumns = userExtraFields.map((field) => ({
    field: `extraField-${field.id}`,
    headerName: field.title,
    headerClassName: 'text-blue-500',
    width: 100,
    filterable: false,
    valueGetter: (params: GridValueGetterParams<FullIdea>) => {
      const userExtra = params.row.createdBy.valueExtraFields?.find((f) => f.userExtraFieldId === field.id);
      return userExtra?.value ?? '';
    }
  }));

  const columns: GridColDef<FullIdea>[] = [
    { field: 'id', headerName: 'ID', headerClassName: 'text-blue-500', width: 100, filterable: false, pinnable: true },
    {
      field: 'title',
      headerName: ttitle,
      headerClassName: 'text-blue-500',
      width: 300,
      pinnable: true,
      valueGetter(params) {
        return params.row?.title ?? '';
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
        return categories.map((category) => category.name) ?? [];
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
      hideable: false,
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
      hideable: false,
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
        return status.map((status) => status.name) ?? [];
      },
      valueGetter(params) {
        return params.row.status.name;
      }
    },
    {
      field: 'revisions',
      headerName: t('grid.evaluated'),
      headerClassName: 'text-blue-500',
      width: 20,
      pinnable: true,
      type: 'boolean',
      valueGetter(params) {
        return params.row.revisions.length > 0 ? true : false;
      }
    },
    {
      field: 'ideaToContest',
      headerName: t('grid.contest'),
      type: 'singleSelect',
      headerClassName: 'text-blue-500',
      valueOptions() {
        return contest.map((cont) => localize<ContestToLanguage & { language: Language }>(cont)?.title ?? '');
      },
      width: 300,
      pinnable: true,
      valueGetter(params) {
        return params.row.ideaToContest && params.row.ideaToContest[0]
          ? localize<ContestToLanguage & { language: Language }>(params.row.ideaToContest[0]?.contest)?.title ?? ''
          : '';
      }
    },
    {
      field: 'Room',
      headerName: t('grid.Room'),
      type: 'singleSelect',
      headerClassName: 'text-blue-500',
      valueOptions() {
        return room.map((r) => localize<RoomToLanguage & { language: Language }>(r)?.name ?? '');
      },
      width: 300,
      pinnable: true,
      valueGetter(params) {
        return params.row.Room ? localize<RoomToLanguage & { language: Language }>(params.row.Room)?.name ?? '' : '';
      }
    },
    {
      field: 'createdAt',
      headerClassName: 'text-blue-500',
      headerName: tcreatedAt,
      filterable: true,
      width: 200,
      valueGetter(params) {
        return DateTimeFormat(params.row.createdAt, langUser[1]);
      }
    },
    {
      field: 'reportDuplicate',
      type: 'boolean',
      headerName: t('grid.btnFilter'),
      width: 200
    },
    {
      field: 'updatedAt',
      headerClassName: 'text-blue-500',
      headerName: tupdatedAt,
      filterable: true,
      width: 200,
      valueGetter(params) {
        return DateTimeFormat(params.row.updatedAt, langUser[1]);
      }
    },
    {
      field: 'createdBy',
      width: 150,
      headerName: t('grid.NameUser'),
      type: 'string',
      headerClassName: 'text-blue-500',
      filterable: false,
      valueGetter(params) {
        return params.value.name as string;
      }
    },
    {
      field: 'description',
      width: 150,
      headerName: t('grid.body'),
      type: 'string',
      headerClassName: 'text-blue-500',
      filterable: false,
      valueGetter(params) {
        return params.value as string;
      }
    },
    {
      field: 'tag',
      width: 150,
      headerName: t('grid.tag'),
      type: 'string',
      filterable: false,
      headerClassName: 'text-blue-500',
      valueGetter(params) {
        return (params.value?.name as string) ?? '';
      }
    },
    {
      field: 'totalViews',
      width: 150,
      headerClassName: 'text-blue-500',
      filterable: false,
      headerName: t('grid.views'),
      type: 'string',
      valueGetter(params) {
        return params.value ?? 0;
      }
    },
    {
      field: 'totalContributions',
      width: 150,
      headerClassName: 'text-blue-500',
      filterable: false,
      headerName: t('grid.contributions'),
      type: 'string',
      valueGetter(params) {
        return params.row.comments.length;
      }
    },
    {
      field: 'commentsExpert',
      width: 150,
      headerClassName: 'text-blue-500',
      filterable: false,
      headerName: t('grid.commentsExpert'),
      type: 'string',
      valueGetter(params) {
        const commentsExpert = params.row.lifeCycleHistoric.filter((l) => l.comment);
        return commentsExpert.length;
      }
    },
    ...extraColumns,
    {
      field: 'actions',
      headerClassName: 'text-blue-500',
      headerName: tactions,
      headerAlign: 'center',
      type: 'actions',
      getActions(params) {
        const isExpertContest = user?.contests.find(
          (cont) => params.row.ideaToContest && params.row.ideaToContest?.some((ideaCont) => ideaCont.contestId === cont.id)
        );
        const isExpertCategory = user?.categories.find(
          (c) => c.id === params.row.categoryId && params.row.ideaToContest && params.row.ideaToContest?.length <= 0
        );
        if (isExpertCategory || isExpertContest || user?.role?.name === RoleName.ADMIN) {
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

  const CustomToolbar = () => {
    return (
      <GridToolbarContainer>
        <GridToolbar />
      </GridToolbarContainer>
    );
  };

  return (
    <>
      <div className="h-[700px] min-h-fit w-full bg-white sm:h-[500px]">
        <DataGridPremium
          apiRef={apiRef}
          localeText={localeText}
          rows={stateIdeas ?? []}
          loading={evaluations.isLoading || isLoadingUser}
          columns={columns}
          initialState={initialState}
          pagination
          checkboxSelection
          componentsProps={{
            filterPanel: { sx: { maxWidth: '90vw' } }
          }}
          components={{ Toolbar: CustomToolbar }}
        />
      </div>
      {open && <RevisionModal open={open} setting={setting} evaluatingIdea={evaluatingIdea} setOpen={setOpen} updateIdea={updateIdea} />}
      {openManger && <ManageSilimarIdea open={openManger} evaluatingIdea={managerIdea} setOpen={setOpenManager} updateIdea={updateIdea} />}
    </>
  );
};

export default AdminExpertArea;
AdminExpertArea.messages = ['AdminExpertArea', 'FormatRelativeDate', 'Unauthorized', ...Admin.messages, ...Layout.messages];
AdminExpertArea.getLayout = function getLayout(page: ReactElement) {
  return (
    <Layout namePage="expertArea" variant={LAYOUT.cms} guard={GUARDS.EXPERT}>
      {page}
    </Layout>
  );
};

export async function getServerSideProps(context: GetServerSidePropsContext) {
  const messages = await getUserLocaleMessages(context, AdminExpertArea.messages);
  const userSession = await getServerAuthSession(context);
  const setting = await get(env.NEXT_PUBLIC_CONFIG_CLIENT) as EdgeConfig;

  const expertAreaDisabled = setting?.features_activation.expert_area_disabled === 'true';

  if (!userSession || expertAreaDisabled) {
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

  const contest = await prisma.contest.findMany({
    where: {
      active: true
    },
    include: {
      contestInfo: {
        include: {
          language: true
        }
      }
    }
  });

  const userExtraFields = await prisma.userExtraField.findMany();

  const userMe = await prisma.user.findUniqueOrThrow({
    where: {
      id: userSession?.user.id
    },
    include: {
      categories: true,
      contests: true
    }
  });

  const room = await prisma.room.findMany({
    where: {
      active: true
    },
    include: {
      roomInfo: {
        include: {
          language: true
        }
      }
    }
  });

  const ideas = await prisma.idea.findMany({
    where: {
      active: true,
      state: 'PUBLISHED'
    },
    orderBy: {
      createdAt: 'desc'
    },
    include: {
      lifeCycleHistoric: true,
      createdBy: {
        include: {
          valueExtraFields: true
        }
      },
      tag: true,
      comments: {
        where: {
          active: true,
          type: 'IDEA',
          isContribution: true
        }
      },
      Room: {
        include: {
          roomInfo: {
            include: {
              language: true
            }
          }
        }
      },
      status: true,
      ideaToContest: {
        include: {
          contest: {
            include: {
              contestInfo: {
                include: {
                  language: true
                }
              }
            }
          }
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

  const formatIdeas = ideas.map((idea) => {
    return {
      ...idea,
      createdBy: {
        ...idea.createdBy,
        valueExtraFields: idea.createdBy.valueExtraFields.map((valueExtra) => ({
          ...valueExtra,
          createdAt: valueExtra.createdAt.getTime(),
          updatedAt: valueExtra.updatedAt.getTime()
        })),
        createdAt: idea.createdAt.getTime(),
        updatedAt: idea.updatedAt.getTime(),
        emailVerified: idea.createdBy.emailVerified?.getTime() ?? null,
        passwordUpdatedAt: idea.createdBy.passwordUpdatedAt?.getTime() ?? null
      },
      tag: idea.tag
        ? {
            ...idea.tag,
            createdAt: idea.tag.createdAt.getTime(),
            updatedAt: idea.tag.updatedAt?.getTime()
          }
        : null,
      comments: idea.comments.map((comm) => ({
        ...comm,
        createdAt: comm.createdAt.getTime()
      })),
      lifeCycleHistoric: idea.lifeCycleHistoric.map((cycleH) => ({
        ...cycleH,
        createdAt: cycleH.createdAt.getTime()
      })),
      Room: {
        ...idea.Room,
        createdAt: idea.Room?.createdAt.getTime() ?? null
      },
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
  });

  const filterIdeas = formatIdeas.filter(
    (i) =>
      (userMe?.categories.some((cat) => cat.id === i.categoryId) && i.ideaToContest.length <= 0) ||
      userMe?.contests.some((con) => i.ideaToContest?.some((ideaC) => ideaC.contestId === con.id))
  );

  return {
    props: {
      messages,
      setting,
      ideas: userSession?.user.role?.name === RoleName.EXPERT ? filterIdeas : formatIdeas,
      categories: categories.map((cat) => ({
        ...cat,
        createdAt: cat.createdAt.getTime()
      })),
      status,
      contest: contest.map((cont) => ({
        ...cont,
        deliberationDate: cont.deliberationDate?.getTime() ?? null,
        endDate: cont.endDate.getTime(),
        startDate: cont.startDate.getTime(),
        voteDate: cont.voteDate?.getTime() ?? null
      })),
      room: room.map((r) => ({
        ...r,
        createdAt: r.createdAt.getTime()
      })),
      userExtraFields: userExtraFields.map((extra) => ({
        ...extra,
        updatedAt: extra.updatedAt.getTime(),
        createdAt: extra.createdAt.getTime()
      }))
    }
  };
}
