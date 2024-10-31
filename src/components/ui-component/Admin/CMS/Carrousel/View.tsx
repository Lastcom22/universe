import { api } from '@/utils/api';
import { Button, Tooltip } from '@mui/material';
import { DataGridPremium, GridActionsCellItem, type GridColDef, type GridRenderCellParams } from '@mui/x-data-grid-premium';
import type { cms_carousels, CarouselToTranslation, PageToWidget } from '@prisma/client';
import { useTranslations } from 'next-intl';
import { useRouter } from 'next/router';
import React, { useState } from 'react';
import VideocamIcon from '@mui/icons-material/Videocam';
import SlideshowIcon from '@mui/icons-material/Slideshow';
import AddItem from './CreateItems/Create';
import LangDataGrid from '@/utils/lang-datagrid/langDataGrid';

export type contentCarrousel = {
  id: string;
};

const CarrouselViewItems = ({ widget, content }: { widget: PageToWidget; content: { ids: contentCarrousel[] } }) => {
  const t = useTranslations('AdminCms');
  const router = useRouter();
  const localeText = LangDataGrid();

  const [create, setCreate] = useState<'SLIDE' | 'VIDEO' | undefined>();
  const ids = content.ids?.map((id) => id);
  const allIds = ids?.map((item) => item.id);

  const { data, isLoading, refetch } = api.carrousel.getAll.useQuery({ id: allIds ?? [] });

  const deleteMutation = api.carrousel.delete.useMutation();

  const redirect = (url: string) => () => {
    router.push(url).catch((err) => {
      console.error(err);
    });
  };

  const doRemove = (id: string) => {
    const shouldDelete = window.confirm(t('confirmDeleteItems'));

    if (shouldDelete) {
      deleteMutation
        .mutateAsync({ id: id })
        .catch((err) => {
          console.error(err);
        })
        .finally(() => {
          refetch().catch((err) => console.log(err));
        });
    }
  };

  const columns: GridColDef[] = [
    { field: 'id', headerName: 'ID', width: 200, filterable: false, pinnable: true },
    {
      field: 'title',
      headerName: 'Title',
      width: 200,
      filterable: false,
      pinnable: true,
      renderCell(params: GridRenderCellParams<cms_carousels & { translations: CarouselToTranslation[] }>) {
        return params.row.translations.length ? params.row.translations[0]?.title : '';
      }
    },
    {
      field: 'IconTypes',
      headerName: 'Type',
      renderCell(params: GridRenderCellParams<cms_carousels & { translations: CarouselToTranslation[] }>) {
        const type = params.row.type;
        if (type === 'SLIDE') {
          return (
            <div>
              <Tooltip title={t('SLIDE')}>
                <SlideshowIcon />
              </Tooltip>
            </div>
          );
        } else {
          return (
            <Tooltip title={t('video')}>
              <VideocamIcon />
            </Tooltip>
          );
        }
      }
    },
    {
      field: 'visible',
      width: 220,
      type: 'boolean',
      headerName: t('visible')
    },
    {
      field: 'createdAt',
      width: 220,
      headerName: t('createdAt')
    },
    {
      field: 'updatedAt',
      width: 220,
      headerName: t('updatedAt')
    },
    {
      field: 'actions',
      type: 'actions',
      headerName: 'Actions',
      getActions(params) {
        return [
          <GridActionsCellItem
            showInMenu
            key={'view'}
            label={t('view')}
            onClick={redirect(`/admin/config/cms_carousels/${params.id}/view`)}
          />,
          <GridActionsCellItem
            showInMenu
            key={'edit'}
            label={t('edit')}
            onClick={redirect(`/admin/config/cms_carousels/${params.id}/update`)}
          />,
          <GridActionsCellItem showInMenu key={'delete'} label="Delete" onClick={() => doRemove(params.id as string)} />
        ];
      }
    }
  ];

  if (isLoading || !data) {
    return <>...</>;
  }

  if (create) {
    return <AddItem type={create} widget={widget} content={content} />;
  }

  return (
    <div className="w-full bg-white pb-11" style={{ height: 500 }}>
      <div>
        <Button
          onClick={() => {
            setCreate('SLIDE');
          }}
          className="mb-5 mr-2 border border-solid border-blue-500 bg-white"
        >
          {t('addSLIDE')}
        </Button>
        <Button
          onClick={() => {
            setCreate('VIDEO');
          }}
          className="mb-5 mr-2 border border-solid border-blue-500 bg-white"
        >
          {t('addVideo')}
        </Button>
      </div>
      <DataGridPremium
        columns={columns}
        localeText={localeText}
        pagination
        rows={data}
      />
    </div>
  );
};

export default CarrouselViewItems;
