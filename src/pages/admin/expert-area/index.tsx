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
  type GridValueGetterParams,
  type GridFilterModel,
  getGridStringOperators,
  getGridNumericOperators,
  GridToolbarDensitySelector,
  GridToolbarFilterButton,
  GridToolbarColumnsButton
} from '@mui/x-data-grid-premium';
import { getUserLocaleMessages } from '@/utils/messages';
import { type GetServerSidePropsContext } from 'next';
import { useState, type ReactElement, useEffect } from 'react';
import Admin from '..';
import { useGridApiRef } from '@mui/x-data-grid-premium';
import { prisma } from '@/server/db';
import { useRouter } from 'next/router';
import type {
  UserExtraField,
  Category,
  Contest,
  ContestToLanguage,
  Language,
  LifeCycle,
  Room,
  RoomToLanguage,
  Tags,
  ValueExtraField,
  IdeaToContest,
  User,
  Idea,
  ExpertAnswer,
  Comment
} from '@prisma/client';
import useLocalizeOrDefault from '@/hooks/useLocalizeOrDefault';
import RevisionModal, { type FullField } from '@/components/ui-component/Admin/ExpertArea/RevisionModal';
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
import { stripHtml, type CustomGridFilterModel } from '../ideas';
import NameUser from '@/utils/formatUserName/nameFormat';
import ExportIdeaaExpertAreaButton from '@/components/admin/idea/ExportIdeasInAreaExpert';

type ColumnVisibilityModel = Record<string, boolean>;

type ideaExpertArea = Idea & {
  _count: {
    lifeCycleHistoric: number;
    comments: number;
  };
  createdBy: User & {
    valueExtraFields?: ValueExtraField[];
  };
  tag: Tags | null;
  Room?: (Room & { roomInfo: (RoomToLanguage & { language: Language })[] }) | null;
  status: LifeCycle;
  ideaToContest?: (IdeaToContest & { contest: Contest & { contestInfo: (ContestToLanguage & { language: Language })[] } })[];
  category: Category;
  revisions: (ExpertAnswer & {
    expertField: FullField;
    user: User;
    comment?: Comment | null;
  })[];
};

const AdminExpertArea = ({
  setting,
  categories,
  status,
  contest,
  room,
  userExtraFields,
  userIsAdmin
}: {
  setting: EdgeConfig;
  categories: Category[];
  status: LifeCycle[];
  contest: (Contest & { contestInfo: (ContestToLanguage & { language: Language })[] })[];
  room: (Room & { roomInfo: (RoomToLanguage & { language: Language })[] })[];
  userExtraFields: UserExtraField[];
  userIsAdmin: boolean;
}) => {
  const router = useRouter();
  const langUser = useUserLanguage();

  const [open, setOpen] = useState(false);
  const localeText = LangDataGrid();
  const [openManger, setOpenManager] = useState(false);
  const [evaluatingIdea, setEvaluatingIdea] = useState<string | null>(null);
  const [managerIdea, setManagerIdea] = useState<string | null>(null);
  const calcAverage = useAverageIdeaRevisions();

  const [paginationModel, setPaginationModel] = useState({
    pageSize: 25,
    page: 0
  });

  const [filterModel, setFilterModel] = useState<CustomGridFilterModel>({
    items: [],
    logicOperator: 'and'
  });

  const { data, isLoading } = api.ideas.getIdeasInExpertAreaAdmin.useQuery({
    paginationModel,
    filterModel
  });

  const similarFilter = router.query.search as string;
  const statusFilter = decodeURIComponent((router.query.status as string) || '');
  const evaluateIdeaQuery = router.query.evaluate as string;

  const apiRef = useGridApiRef();

  const extraColumnVisibility = userExtraFields.reduce((model, field) => {
    model[`extraField.${field.id}`] = false;
    return model;
  }, {} as ColumnVisibilityModel);

  const getDefaultFilters = () => {
    const defaultFilters = [];

    if (statusFilter) {
      defaultFilters.push({
        field: 'status.name',
        operator: 'is' as const,
        value: statusFilter
      });
    }

    if (similarFilter) {
      defaultFilters.push({
        field: 'reportDuplicate',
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
  }, [statusFilter, similarFilter]);

  const initialState = useKeepGroupedColumnsHidden({
    apiRef,
    initialState: {
      columns: {
        orderedFields: ['createdAt'],
        columnVisibilityModel: {
          revisions: false,
          ['contest.name']: false,
          ['room.name']: false,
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
    field: `extraField.${field.id}`,
    headerName: field.title,
    headerClassName: 'text-blue-500',
    width: 100,
    valueGetter: (params: GridValueGetterParams<ideaExpertArea>) => {
      const userExtra = params.row.createdBy.valueExtraFields?.find((f) => f.userExtraFieldId === field.id);
      return stripHtml(userExtra?.value ?? '');
    }
  }));

  const columns: GridColDef<ideaExpertArea>[] = [
    {
      field: 'id',
      headerName: 'ID',
      filterOperators: getGridStringOperators().filter((operator) => operator.value !== 'isAnyOf'),
      headerClassName: 'text-blue-500',
      width: 100,
      pinnable: true
    },
    {
      field: 'title',
      headerName: ttitle,
      headerClassName: 'text-blue-500',
      width: 300,
      filterOperators: getGridStringOperators().filter((operator) => operator.value !== 'isAnyOf'),
      pinnable: true,
      valueGetter(params) {
        return params.row?.title ?? '';
      }
    },
    {
      field: 'category.name',
      headerName: tcategory,
      headerClassName: 'text-blue-500',
      width: 120,
      filterOperators: getGridStringOperators().filter((operator) => operator.value !== 'isAnyOf'),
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
        return params.row.category.name;
      }
    },
    {
      field: 'averageViability',
      align: 'center',
      hideable: false,
      filterable: false,
      headerClassName: 'text-blue-500',
      headerAlign: 'center',
      type: 'number',
      width: 20,
      renderHeader() {
        return <StarHalfIcon fontSize="small" />;
      },
      valueGetter(params) {
        const { viabilityAverage } = calcAverage(params.row);
        return !isNaN(viabilityAverage ?? NaN) ? viabilityAverage : 0;
      }
    },
    {
      field: 'averageTech',
      align: 'center',
      filterable: false,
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
        return !isNaN(techAverage ?? NaN) ? techAverage : 0;
      }
    },
    {
      field: 'totalVotes',
      align: 'center',
      headerClassName: 'text-blue-500',
      headerAlign: 'center',
      filterOperators: getGridNumericOperators().filter((operator) => operator.value !== 'isAnyOf'),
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
      filterOperators: getGridNumericOperators().filter((operator) => operator.value !== 'isAnyOf'),
      headerClassName: 'text-blue-500',
      headerAlign: 'center',
      width: 20,
      renderHeader() {
        return <ChatBubbleOutlineIcon fontSize="small" />;
      }
    },
    {
      field: 'status.name',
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
      field: 'revisions.name',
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
      field: 'contest.name',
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
      field: 'room.name',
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
      filterable: false,
      width: 200,
      valueGetter(params) {
        return DateTimeFormat(params.row.createdAt, langUser[1]);
      }
    },
    {
      field: 'reportDuplicate',
      type: 'boolean',
      headerClassName: 'text-blue-500',
      headerName: t('grid.btnFilter'),
      width: 200
    },
    {
      field: 'updatedAt',
      headerClassName: 'text-blue-500',
      headerName: tupdatedAt,
      filterable: false,
      width: 200,
      valueGetter(params) {
        return DateTimeFormat(params.row.updatedAt, langUser[1]);
      }
    },
    {
      field: 'createdBy.name',
      width: 150,
      headerName: t('grid.NameUser'),
      type: 'string',
      filterOperators: getGridStringOperators().filter((operator) => operator.value !== 'isAnyOf'),
      headerClassName: 'text-blue-500',
      filterable: true,
      valueGetter(params) {
        const user = NameUser(params.row.createdBy, setting);
        return user;
      }
    },
    {
      field: 'description',
      width: 150,
      headerName: t('grid.body'),
      type: 'string',
      filterOperators: getGridStringOperators().filter((operator) => operator.value !== 'isAnyOf'),
      headerClassName: 'text-blue-500',
      filterable: true,
      valueGetter(params) {
        return stripHtml(params.value as string);
      }
    },
    {
      field: 'tag.name',
      width: 150,
      headerName: t('grid.tag'),
      type: 'string',
      filterOperators: getGridStringOperators().filter((operator) => operator.value !== 'isAnyOf'),
      filterable: true,
      headerClassName: 'text-blue-500',
      valueGetter(params) {
        return (params.row.tag?.name as string) ?? '';
      }
    },
    {
      field: 'totalViews',
      width: 150,
      headerClassName: 'text-blue-500',
      filterable: true,
      filterOperators: getGridNumericOperators().filter((operator) => operator.value !== 'isAnyOf'),
      headerName: t('grid.views'),
      type: 'number',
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
        return params.row._count.comments;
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
        const commentsExpert = params.row._count.lifeCycleHistoric;
        return commentsExpert;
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
      }
    }
  ];

  const CustomToolbar = () => {
    return (
      <GridToolbarContainer>
        <GridToolbarColumnsButton />
        <GridToolbarFilterButton />
        <GridToolbarDensitySelector />
        {userIsAdmin && <ExportIdeaaExpertAreaButton userExtraFields={userExtraFields} langUser={langUser} t={t} />}
      </GridToolbarContainer>
    );
  };

  return (
    <>
      <div className="h-[700px] min-h-fit w-full bg-white sm:h-[500px]">
        <DataGridPremium
          apiRef={apiRef}
          localeText={localeText}
          rows={data?.ideas ?? []}
          loading={isLoading}
          columns={columns}
          initialState={initialState}
          pagination
          paginationModel={paginationModel}
          onPaginationModelChange={setPaginationModel}
          rowCount={data?.totalIdeas ?? 0}
          paginationMode="server"
          checkboxSelection
          componentsProps={{
            filterPanel: { sx: { maxWidth: '90vw' } }
          }}
          components={{ Toolbar: CustomToolbar }}
          filterModel={filterModel as GridFilterModel}
          onFilterModelChange={(newFilterModel) => setFilterModel(newFilterModel as CustomGridFilterModel)}
        />
      </div>
      {open && <RevisionModal open={open} setting={setting} evaluatingIdea={evaluatingIdea} setOpen={setOpen} />}
      {openManger && <ManageSilimarIdea open={openManger} evaluatingIdea={managerIdea} setOpen={setOpenManager} />}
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
  const setting = (await get(env.NEXT_PUBLIC_CONFIG_CLIENT)) as EdgeConfig;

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
    },
    orderBy: {
      order: 'asc'
    }
  });

  const contest = await prisma.contest.findMany({
    where: {
      active: true
    },
    select: {
      id: true,
      contestInfo: {
        include: {
          language: true
        }
      }
    }
  });

  const userExtraFields = await prisma.userExtraField.findMany();

  const room = await prisma.room.findMany({
    where: {
      active: true
    },
    select: {
      id: true,
      roomInfo: {
        include: {
          language: true
        }
      }
    }
  });

  return {
    props: {
      messages,
      setting,
      categories: categories.map((cat) => ({
        ...cat,
        createdAt: cat.createdAt.getTime()
      })),
      status,
      userIsAdmin: userSession.user.role?.name === 'ADMIN',
      contest,
      room,
      userExtraFields: userExtraFields.map((extra) => ({
        ...extra,
        updatedAt: extra.updatedAt.getTime(),
        createdAt: extra.createdAt.getTime()
      }))
    }
  };
}
