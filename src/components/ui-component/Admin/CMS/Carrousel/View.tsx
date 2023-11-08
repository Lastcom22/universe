import { api } from '@/utils/api';
import { Button, Tooltip } from '@mui/material';
import { DataGridPremium, GridActionsCellItem, type GridColDef, type GridRenderCellParams } from '@mui/x-data-grid-premium';
import type { cms_carousels, CarouselToTranslation } from '@prisma/client';
import { useTranslations } from 'next-intl';
import { useRouter } from 'next/router';
import React from 'react';
import VideocamIcon from '@mui/icons-material/Videocam';
import SlideshowIcon from '@mui/icons-material/Slideshow';

const CarrouselViewItems = () => {
  const t = useTranslations('AdminConfig');
  const router = useRouter();

  const { data, isLoading, refetch } = api.carrousel.getAll.useQuery();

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
          refetch().catch((err)=> console.log(err))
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
          <GridActionsCellItem showInMenu key={'view'} label={t('view')} onClick={redirect(`./cms_carousels/${params.id}/view`)} />,
          <GridActionsCellItem showInMenu key={'edit'} label={t('edit')} onClick={redirect(`./cms_carousels/${params.id}/update`)} />,
          <GridActionsCellItem showInMenu key={'delete'} label="Delete" onClick={() => doRemove(params.id as string)} />
        ];
      }
    }
  ];

  if (isLoading || !data) {
    return <>...</>;
  }

  return (
    <div className="h-full min-h-fit w-full bg-white" style={{ height: 800 }}>
      <div>
        <Button
          onClick={() => {
            router.push(`./cms_carousels/create/SLIDE/create`).catch((err) => console.log(err));
          }}
          className="mb-5 mr-2 border border-solid border-blue-500 bg-white"
        >
          {t('addSLIDE')}
        </Button>
        <Button
          onClick={() => {
            router.push(`./cms_carousels/create/VIDEO/create`).catch((err) => console.log(err));
          }}
          className="mb-5 mr-2 border border-solid border-blue-500 bg-white"
        >
          {t('addVideo')}
        </Button>
      </div>
      <DataGridPremium columns={columns} rows={data} />
    </div>
  );
};

export default CarrouselViewItems;
