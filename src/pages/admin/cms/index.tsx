/* eslint-disable @typescript-eslint/no-unsafe-assignment */
import { Chip, Tooltip } from '@mui/material';
import Toolbar from '@/components/ui-component/Table/Toolbar';
import { GUARDS, LAYOUT } from '@/constants';
import Layout from '@/layout';
import { prisma } from '@/server/db';
import HomeIcon from '@mui/icons-material/Home';
import TipsAndUpdatesIcon from '@mui/icons-material/TipsAndUpdates';
import FolderOpenIcon from '@mui/icons-material/FolderOpen';
import { getUserLocaleMessages } from '@/utils/messages';
import DescriptionIcon from '@mui/icons-material/Description';
import PhotoAlbumIcon from '@mui/icons-material/PhotoAlbum';
import GridOnIcon from '@mui/icons-material/GridOn';
import {
  DataGridPremium,
  type GridColDef,
  useGridApiRef,
  useKeepGroupedColumnsHidden,
  GridActionsCellItem
} from '@mui/x-data-grid-premium';
import type { Directory, Language, Page, pageToLanguage } from '@prisma/client';
import { type GetServerSidePropsContext } from 'next';
import { useTranslations } from 'next-intl';
import { useRouter } from 'next/router';
import React, { type ReactElement } from 'react';
import Admin from '..';
import Link from 'next/link';
import { api } from '@/utils/api';
import Backdrop from '@mui/material/Backdrop';
import SpeedDial from '@mui/material/SpeedDial';
import EditIcon from '@mui/icons-material/Edit';
import SpeedDialIcon from '@mui/material/SpeedDialIcon';
import SpeedDialAction from '@mui/material/SpeedDialAction';
import BreadcrumbsIdea from '@/components/ui-component/Breadcrumbs';
import LangDataGrid from '@/utils/lang-datagrid/langDataGrid';
import { type EdgeConfig } from '@/types/edge_config';
import { env } from '@/env.mjs';
import { get } from '@vercel/edge-config';
import DateTimeFormat from '@/utils/dates/DateTimeFormat';

type prop = Page & {
  pageInfo?: (pageToLanguage & { language: Language })[];
  directory?: (Directory & { directoryPage: Page & { pageInfo?: (pageToLanguage & { language: Language })[] } })[];
};

const AdminCms = ({ pages, setting }: { pages: prop[]; setting: EdgeConfig }) => {
  const t = useTranslations('AdminCms');
  const router = useRouter();
  const apiRef = useGridApiRef();
  const deleteMutation = api.pages.deletePage.useMutation();
  const localeText = LangDataGrid();

  //settings
  const pageRepository = setting.cms.repositorios === 'true';
  const cmsDisabled = setting.cms.innovation_portal_level === 'false';

  const [open, setOpen] = React.useState(false);
  const handleOpen = () => setOpen(true);
  const handleClose = () => setOpen(false);

  const { data: meUser } = api.users.me.useQuery();

  const initialState = useKeepGroupedColumnsHidden({
    apiRef
  });

  const doDelete = (id: string) => {
    if (window.confirm(t('confirmDelete'))) {
      deleteMutation
        .mutateAsync({ id: id })
        .then(() => router.reload())
        .catch((err) => console.log(err));
    }
  };

  const redirect = (url: string) => () => {
    router.push(url).catch((err) => {
      console.error(err);
    });
  };

  const columns: GridColDef<prop>[] = [
    { field: 'id', headerName: 'ID', width: 90, pinnable: true },
    {
      field: 'pageInfo',
      filterable: false,
      headerName: t('translations'),
      renderCell(params) {
        const infoArray = params.row.pageInfo;
        const chips = infoArray?.map((info, index) => <Chip key={index} label={info.language.name} color={'primary'} className="mr-2" />);

        return <div>{chips}</div>;
      }
    },
    {
      field: 'type',
      width: 80,
      filterable: false,
      headerName: t('type'),
      renderCell(params) {
        const type = params.row.type;
        const path = params.row.path;

        if (type === 'DIRECTORY') {
          return (
            <div>
              <Tooltip title={t('tooltipDirectory')}>
                <FolderOpenIcon />
              </Tooltip>
            </div>
          );
        } else if (type === 'PAGE' && path === '/') {
          return (
            <Tooltip title={t('tooltipHome')}>
              <HomeIcon />
            </Tooltip>
          );
        } else if (type === 'PAGE' && path === 'ideation') {
          return (
            <Tooltip title={t('tooltipIdeation')}>
              <TipsAndUpdatesIcon />
            </Tooltip>
          );
        } else if (type === 'COLLECTION') {
          return (
            <Tooltip title={t('tooltipCollection')}>
              <GridOnIcon />
            </Tooltip>
          );
        } else if (type === 'SIMPLE') {
          return (
            <Tooltip title={t('tooltipSimple')}>
              <DescriptionIcon />
            </Tooltip>
          );
        } else if (type === 'REPOSITORY') {
          return (
            <Tooltip title={t('tooltipRepository')}>
              <PhotoAlbumIcon />
            </Tooltip>
          );
        } else {
          return null;
        }
      }
    },
    {
      field: 'Anidado',
      width: 100,
      headerName: 'Anidar elemento en',
      renderCell(params) {
        if (params.row.directory) {
          const pageInfo = params.row.directory[0]?.directoryPage.pageInfo;
          const languageAbbreviation = meUser?.details?.language;

          const name = pageInfo?.find((x) => x.language.abbreviation === languageAbbreviation)?.name || pageInfo ? pageInfo[0]?.name : '';

          return (
            <span>
              <Link
                href={`/${params.row.directory[0]?.directoryPage.path || ''}`}
                target="_blank"
                className="text-blue-700 hover:text-orange-500"
              >
                {name}
              </Link>
            </span>
          );
        } else {
          return null;
        }
      },
      valueGetter(params) {
        if (params.row.directory) {
          const pageInfo = params.row.directory[0]?.directoryPage.pageInfo;
          const languageAbbreviation = meUser?.details?.language;
          const name = pageInfo?.find((x) => x.language.abbreviation === languageAbbreviation)?.name || pageInfo ? pageInfo[0]?.name : '';
          return name;
        } else {
          return null;
        }
      }
    },
    {
      field: 'title',
      width: 300,
      headerName: t('title'),
      renderCell(params) {
        return (
          <span>
            <Link href={`/${params.row.path ?? ''}`} target="_blank" className="text-blue-700 hover:text-orange-500">
              {params.value}
            </Link>
          </span>
        );
      },
      valueGetter(params) {
        const languageAbbreviation = meUser?.details?.language;
        const name =
          params?.row.pageInfo?.find((x) => x.language.abbreviation === languageAbbreviation)?.name ??
          params?.row.pageInfo?.[0]?.name ??
          params?.row.title ??
          '';
        return name;
      }
    },
    {
      field: 'createdAt',
      width: 200,
      headerName: t('createdAt')
    },
    {
      field: 'updatedAt',
      width: 200,
      headerName: t('updatedAt')
    },
    {
      field: 'actions',
      type: 'actions',
      headerName: t('actions'),
      getActions: (params) => {
        const actions = [
          <GridActionsCellItem showInMenu key={'edit'} label={t('view')} onClick={redirect(`/admin/cms/edit/${params.id}`)} />,
          <GridActionsCellItem showInMenu key={'edit'} label={t('edit')} onClick={redirect(`/admin/cms/update/${params.id}`)} />,
          <GridActionsCellItem showInMenu key={'edit'} label={t('delete')} onClick={() => doDelete(params.id as string)} />
        ];
        const pageAction = [
          <GridActionsCellItem showInMenu key={'edit'} label={t('view')} onClick={redirect(`/admin/cms/edit/${params.id}`)} />
        ];
        return params.row.type === 'PAGE' ? pageAction : actions;
      }
    }
  ];

  const createPage = (page: string) => {
    router.push(`/admin/cms/${page}`).catch((err) => {
      console.error(err);
    });
  };

  const actions = [
    { icon: <FolderOpenIcon />, name: t('add_page_directory'), onclickB: () => createPage('create/pageDirectory') },
    { icon: <GridOnIcon />, name: t('add_page_collection'), onclickB: () => createPage('create/pageCollection') },
    { icon: <DescriptionIcon />, name: t('add_page_simple'), onclickB: () => createPage('create/pageSimple') },
    ...(pageRepository
      ? [{ icon: <PhotoAlbumIcon />, name: t('add_page_Repository'), onclickB: () => createPage('create/pageRepository') }]
      : [])
  ];

  const action = cmsDisabled
    ? actions.filter((action) => action.name === t('add_page_simple') || action.name === t('add_page_Repository'))
    : actions;

  return (
    <>
      <div className="ml-7 w-full text-left">
        <BreadcrumbsIdea />
      </div>
      <div className="h-full min-h-fit w-full rounded bg-white" style={{ height: 600, position: 'relative' }}>
        <DataGridPremium
          apiRef={apiRef}
          localeText={localeText}
          rows={pages ?? []}
          columns={columns}
          initialState={initialState}
          pagination
          checkboxSelection
          rowCount={pages.length}
          columnVisibilityModel={{
            state: false
          }}
          componentsProps={{
            filterPanel: { sx: { maxWidth: '90vw' } }
          }}
          components={{ Toolbar: Toolbar }}
        />

        <Backdrop open={open} />
        <SpeedDial
          ariaLabel="SpeedDial tooltip example"
          sx={{ position: 'fixed', bottom: 16, right: 22, '& .MuiFab-primary': { backgroundColor: '#1976d2', color: 'ffff' } }}
          icon={<SpeedDialIcon openIcon={<EditIcon />} />}
          onClose={handleClose}
          onOpen={handleOpen}
          open={open}
        >
          {action.map((action) => (
            <SpeedDialAction
              sx={{ zIndex: 12 }}
              key={action.name}
              className="bg-white"
              icon={action.icon}
              tooltipTitle={<span style={{ whiteSpace: 'nowrap', display: 'inline-block' }}>{action.name}</span>}
              tooltipOpen
              onClick={action.onclickB}
            />
          ))}
        </SpeedDial>
      </div>
    </>
  );
};

export default AdminCms;
AdminCms.messages = ['AdminCms', 'Breadcrumbs', ...Admin.messages, ...Layout.messages];
AdminCms.getLayout = function getLayout(page: ReactElement) {
  return (
    <Layout namePage="paginas" variant={LAYOUT.cms} guard={GUARDS.CMS}>
      {page}
    </Layout>
  );
};

export async function getServerSideProps(context: GetServerSidePropsContext) {
  const messages = await getUserLocaleMessages(context, AdminCms.messages);
  const setting = (await get(env.NEXT_PUBLIC_CONFIG_CLIENT)) as EdgeConfig;

  const cmsDisabled = setting.cms.innovation_portal_level === 'false';

  const pages = await prisma.page.findMany({
    where: {
      active: true
    },
    orderBy: {
      createdAt: 'asc'
    },
    include: {
      directory: {
        include: {
          directoryPage: {
            include: {
              pageInfo: {
                include: {
                  language: true
                }
              }
            }
          }
        }
      },
      pageInfo: {
        include: {
          language: true
        }
      }
    }
  });

  const FiltersPages = cmsDisabled ? pages.filter((p) => p.type !== 'COLLECTION' && p.type !== 'DIRECTORY') : pages;

  const formattedPages = FiltersPages.map((page) => ({
    ...page,
    createdAt: DateTimeFormat(page.createdAt),
    updatedAt: DateTimeFormat(page.updatedAt),
    directory: page.directory.map((di) => ({
      ...di,
      directoryPage: {
        ...di.directoryPage,
        createdAt: DateTimeFormat(di.directoryPage.createdAt),
        updatedAt: DateTimeFormat(di.directoryPage.updatedAt)
      }
    }))
  }));

  return {
    props: {
      messages,
      setting,
      pages: formattedPages
    }
  };
}
