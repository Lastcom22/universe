/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable @typescript-eslint/no-unsafe-call */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
import { GUARDS, LAYOUT } from '@/constants';
import Layout from '@/layout';
import {
  DataGridPremium,
  type GridColDef,
  useKeepGroupedColumnsHidden,
  GridActionsCellItem,
  GridToolbar,
  GridToolbarContainer,
  type GridRowSelectionModel,
  type GridRowId,
  type GridValueGetterParams,
  type GridFilterModel,
  getGridNumericOperators,
  getGridStringOperators
} from '@mui/x-data-grid-premium';
import { getUserLocaleMessages } from '@/utils/messages';
import { type GetServerSidePropsContext } from 'next';
import { useMemo, useState, type ReactElement } from 'react';
import Admin from '..';
import React from 'react';
import { useGridApiRef } from '@mui/x-data-grid-premium';
import type { Category, IdeaExtraField, LifeCycle } from '@prisma/client';
import { IdeaState } from '@prisma/client';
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
import { usePathname } from 'next/navigation';
import DOMPurify from 'dompurify';
import ExportButton from '@/components/admin/idea/DescargarCVS';

export const convertRowIdsToStrings = (ids: GridRowId[]) => ids.map((id) => String(id));

export const stripHtml = (html: string): string => {
  return DOMPurify.sanitize(html, { ALLOWED_TAGS: [], ALLOWED_ATTR: [] });
};

const filterOperators = ['contains', 'is', 'not', 'equals', 'startsWith', 'endsWith', 'isEmpty', 'isNotEmpty', '<', '>', '<=', '>=', '!=', '='] as const;

 type FilterOperator = (typeof filterOperators)[number];

type FilterItem = {
  field: string;
  operator: FilterOperator;
  value?: string;
};

// Tipamos el modelo del filtro
interface CustomGridFilterModel {
  items: FilterItem[];
  logicOperator: 'and' | 'or';
}

type ColumnVisibilityModel = {
  [key: string]: boolean;
};

const AdminIdeas = ({
  categories,
  status,
  ideaExtraFields
}: {
  ideaExtraFields: IdeaExtraField[];
  categories: Category[];
  status: LifeCycle[];
}) => {
  const langUser = useUserLanguage();
  const apiRef = useGridApiRef();
  const localeText = LangDataGrid();
  const pathname = usePathname();
  const router = useRouter();
  const { state } = router.query as { state?: string };

  const [paginationModel, setPaginationModel] = useState({
    pageSize: 25,
    page: 0
  });

  const [filterModel, setFilterModel] = useState<CustomGridFilterModel>({
    items: [],
    logicOperator: 'and'
  });

  const { data, isLoading } = api.ideas.getAllInAdmin.useQuery({
    paginationModel,
    filterModel
  });

  const deleteMutation = api.ideas.delete.useMutation();

  const basePath = useMemo(() => window.location.href.replace(pathname, ''), [pathname]);

  const extraColumns = ideaExtraFields.map((field) => ({
    field: `extraField.${field.id}`,
    headerName: field.title,
    headerClassName: 'text-blue-500',
    width: 100,
    filterable: true,
    valueGetter: (params: GridValueGetterParams<FullIdea>) => {
      const ideaExtrafield = params.row.valueExtraField?.find((f) => f.ideaExtraFieldId === field.id);
      return stripHtml(ideaExtrafield?.value ?? '');
    }
  }));

  const extraColumnsHide = extraColumns.reduce<ColumnVisibilityModel>((acc, column) => {
    acc[column.field] = false;
    return acc;
  }, {});

  const initialState = useKeepGroupedColumnsHidden({
    apiRef,
    initialState: {
      columns: {
        columnVisibilityModel: {
          body: false,
          bag: false,
          url: false,
          views: false,
          tag: false,
          tags: false,
          room: false,
          contest: false,
          city: false,
          country: false,
          lastName: false,
          nombre: false,
          ...extraColumnsHide
        }
      },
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
      filterOperators: getGridStringOperators().filter(
        (operator) => operator.value !== "isAnyOf",
      ),
      headerClassName: 'text-blue-500',
      width: 300,
      pinnable: true,
      valueGetter(params) {
        return params.row.title ?? '';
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
      field: 'createdBy.name',
      headerName: t('grid.createdBy'),
      headerClassName: 'text-blue-500',
      filterOperators: getGridStringOperators().filter(
        (operator) => operator.value !== "isAnyOf" && operator.value !== "isEmpty" && operator.value !== "isNotEmpty",
      ),
      valueGetter(params) {
        return params.row.createdBy.name ?? '';
      }
    },
    {
      field: 'category.name',
      headerName: t('grid.category'),
      headerClassName: 'text-blue-500',
      type: 'singleSelect',
      valueOptions() {
        return categories.map((category) => category.name) ?? [];
      },
      valueGetter(params) {
        return params.row.category.name;
      }
    },
    {
      field: 'averageViability',
      align: 'center',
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
        return !isNaN(viabilityAverage) ? viabilityAverage : 0;
      }
    },
    {
      field: 'averageTech',
      align: 'center',
      filterable: false,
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
      filterOperators: getGridNumericOperators().filter(
        (operator) => operator.value !== "isAnyOf",
      ),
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
      field: 'totalComments',
      align: 'center',
      filterOperators: getGridNumericOperators().filter(
        (operator) => operator.value !== "isAnyOf",
      ),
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
      field: 'status.name',
      headerName: tstatus,
      headerClassName: 'text-blue-500',
      type: 'singleSelect',
      valueOptions() {
        return status.map((status) => status.name) ?? [];
      },
      valueGetter(params) {
        return params.row.status.name ?? '';
      }
    },
    {
      field: 'createdAt',
      width: 250,
      filterable: false,
      headerName: t('grid.createdAt'),
      headerClassName: 'text-blue-500',
      type: 'Date',
      valueGetter(params) {
        return DateTimeFormat(new Date(params.value as unknown as number), langUser[1]);
      }
    },
    {
      field: 'nombre',
      width: 150,
      filterable: false,
      headerName: t('grid.NameUser'),
      headerClassName: 'text-blue-500',
      type: 'string',
      valueGetter(params) {
        const nameUser = params.row.createdBy.details?.firstName ?? '';
        return nameUser;
      }
    },
    {
      field: 'lastName',
      width: 150,
      filterable: false,
      headerName: t('grid.lastname'),
      headerClassName: 'text-blue-500',
      type: 'string',
      valueGetter(params) {
        const lastName = params.row.createdBy.details?.firstLastName ?? '';
        return lastName;
      }
    },
    {
      field: 'country',
      width: 150,
      filterable: false,
      headerName: t('grid.country'),
      headerClassName: 'text-blue-500',
      type: 'string',
      valueGetter(params) {
        const country = params.row.createdBy.details?.cities?.Countries?.name ?? '';
        return country;
      }
    },
    {
      field: 'city.name',
      width: 150,
      filterable: true,
      filterOperators: getGridStringOperators().filter(
        (operator) => operator.value !== "isAnyOf" && operator.value !== "isEmpty" && operator.value !== "isNotEmpty",
      ),
      headerName: t('grid.city'),
      headerClassName: 'text-blue-500',
      type: 'string',
      valueGetter(params) {
        const city = params.row.createdBy.details?.cities?.name ?? '';
        return city;
      }
    },
    {
      field: 'contest.name',
      width: 150,
      filterable: true,
      filterOperators: getGridStringOperators().filter(
        (operator) => operator.value !== "isAnyOf" && operator.value !== "isEmpty" && operator.value !== "isNotEmpty",
      ),
      headerName: t('grid.contest'),
      headerClassName: 'text-blue-500',
      type: 'string',
      valueGetter(params) {
        const contest =
          params.row.ideaToContest?.[0]?.contest.contestInfo.find((c) => c.languageId === langUser[0])?.title ??
          params.row.ideaToContest?.[0]?.contest.contestInfo[0]?.title ??
          '';
        return contest;
      }
    },
    {
      field: 'room.name',
      width: 150,
      filterable: true,
      filterOperators: getGridStringOperators().filter(
        (operator) => operator.value !== "isAnyOf" && operator.value !== "isEmpty" && operator.value !== "isNotEmpty",
      ),
      headerName: t('grid.Room'),
      headerClassName: 'text-blue-500',
      type: 'string',
      valueGetter(params) {
        const room = params.row.Room?.roomInfo.find((r) => r.languageId === langUser[0])?.name ?? params.row.Room?.roomInfo[0]?.name ?? '';
        return room;
      }
    },
    {
      field: 'bag.name',
      width: 150,
      filterable: true,
      filterOperators: getGridStringOperators().filter(
        (operator) => operator.value !== "isAnyOf" && operator.value !== "isEmpty" && operator.value !== "isNotEmpty",
      ),
      headerName: t('grid.bag'),
      headerClassName: 'text-blue-500',
      type: 'string',
      valueGetter(params) {
        const bag = params.row.bag?.bagInfo?.find((r) => r.languageId === langUser[0])?.name ?? params.row.bag?.bagInfo?.[0]?.name ?? '';
        return bag;
      }
    },
    {
      field: 'tag.name',
      width: 150,
      filterable: true,
      filterOperators: getGridStringOperators().filter(
        (operator) => operator.value !== "isAnyOf" && operator.value !== "isEmpty" && operator.value !== "isNotEmpty",
      ),
      headerName: t('grid.tag'),
      headerClassName: 'text-blue-500',
      type: 'string',
      valueGetter(params) {
        const tag = params.row.tag?.name ?? '';
        return tag;
      }
    },
    {
      field: 'tags.name',
      width: 150,
      filterable: true,
      headerName: 'Tags',
      filterOperators: getGridStringOperators().filter(
        (operator) => operator.value !== "isAnyOf" && operator.value !== "isEmpty" && operator.value !== "isNotEmpty",
      ),
      headerClassName: 'text-blue-500',
      type: 'string',
      valueGetter: (params) => {
        const tags = (params.row.tags) ?? [];
        const tagsName = tags.map((c) => c.name).join(', ');
        return tagsName;
      }
    },
    {
      field: 'totalViews',
      width: 150,
      filterOperators: getGridNumericOperators().filter(
        (operator) => operator.value !== "isAnyOf",
      ),
      filterable: true,
      headerName: t('grid.views'),
      headerClassName: 'text-blue-500',
      type: 'number',
      valueGetter(params) {
        return (params.value as number) ?? 0;
      }
    },
    {
      field: 'url',
      width: 150,
      filterable: false,
      headerName: t('grid.url'),
      headerClassName: 'text-blue-500',
      type: 'string',
      valueGetter(params) {
        const url = `${basePath}/ideas/${params.row.id}`;
        return url;
      }
    },
    {
      field: 'description',
      width: 150,
      filterable: true,
      filterOperators: getGridStringOperators().filter(
        (operator) => operator.value !== "isAnyOf",
      ),
      headerName: t('grid.body'),
      headerClassName: 'text-blue-500',
      type: 'string',
      valueGetter(params) {
        return stripHtml((params.value as string) ?? '');
      }
    },
    ...extraColumns,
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
    <ExportButton />
      <div className="h-[700px] min-h-fit w-full bg-white sm:h-[500px]">
        <DataGridPremium
          apiRef={apiRef}
          rows={data?.ideas as FullIdea[] ?? []}
          pagination
          paginationModel={paginationModel}
          onPaginationModelChange={setPaginationModel}
          rowCount={data?.totalIdeas ?? 0}
          paginationMode="server"
          localeText={localeText}
          columns={columns}
          loading={isLoading}
          initialState={initialState}
          checkboxSelection
          onRowSelectionModelChange={handleGetSelectedIds}
          componentsProps={{
            filterPanel: { sx: { maxWidth: '90vw' } }
          }}
          components={{ Toolbar: CustomToolbar }}
          filterModel={filterModel as GridFilterModel}
          onFilterModelChange={(newFilterModel) => setFilterModel(newFilterModel as CustomGridFilterModel)}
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
      active: true,
      state: 'PUBLISHED'
    },
    orderBy: {
      createdAt: 'desc'
    },
    include: {
      valueExtraField: true,
      tags: true,
      tag: true,
      bag: {
        select: {
          id: true,
          bagInfo: {
            select: {
              name: true
            }
          }
        }
      },
      Room: {
        include: {
          roomInfo: true
        }
      },
      ideaToContest: {
        include: {
          contest: {
            include: {
              contestInfo: true
            }
          }
        }
      },
      createdBy: {
        include: {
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
      },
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
  const ideaExtraFields = await prisma.ideaExtraField.findMany();

  return {
    props: {
      messages,
      setting,
      ideaExtraFields: ideaExtraFields.map((extra) => ({
        ...extra,
        updatedAt: extra.updatedAt.getTime(),
        createdAt: extra.createdAt.getTime()
      })),
      ideas: ideas.map((i) => ({
        ...i,
        tag: i.tag
          ? {
              ...i.tag,
              createdAt: i.tag?.createdAt?.getTime() ?? null,
              updatedAt: i.tag?.updatedAt?.getTime() ?? null
            }
          : null,
        Room: i.Room
          ? {
              ...i.Room,
              createdAt: i.Room?.createdAt?.getTime() ?? null
            }
          : null,
        ideaToContest: i.ideaToContest.map((ic) => ({
          ...ic,
          contest: {
            ...ic.contest,
            voteDate: ic.contest.voteDate?.getTime() ?? null,
            deliberationDate: ic.contest.deliberationDate?.getTime() ?? null,
            startDate: ic.contest.startDate.getTime(),
            endDate: ic.contest.endDate.getTime()
          }
        })),
        category: {
          ...i.category,
          createdAt: i.category.createdAt.getTime()
        },
        valueExtraField: i.valueExtraField.map((valueExtra) => ({
          ...valueExtra,
          createdAt: valueExtra.createdAt.getTime(),
          updatedAt: valueExtra.updatedAt.getTime()
        })),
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
