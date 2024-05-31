import { Chip, Paper, Table, TableBody, TableCell, TableContainer, TableHead, TableRow } from '@mui/material';
import TabPanel from '@/components/ui-component/TabPanel';
import { Tab, Tabs } from '@mui/material';
import { useTranslations } from 'next-intl';
import React, { useState } from 'react';
import parse from 'html-react-parser';
import Toolbar from '@/components/ui-component/Table/Toolbar';
import withLanguage, { type WithLanguageProps } from '@/hof/withLanguage';
import { api } from '@/utils/api';
import Link from 'next/link';
import { DataGridPremium, type GridColDef } from '@mui/x-data-grid-premium';
import type { PageCollectionItemAttachment } from '@prisma/client';
import LangDataGrid from '@/utils/lang-datagrid/langDataGrid';
import useUserLanguage from '@/hooks/useUserLanguage';
import DateTimeFormat from '@/utils/dates/DateTimeFormat';


const ViewArchiveItem = ({ id, getLanguageId }: { id: string } & WithLanguageProps) => {

  const { data, isLoading } = api.pages.getAllItem.useQuery({ id })
  const localeText = LangDataGrid();

  const t = useTranslations('AdminCms');
  const LanguageId = getLanguageId();
  const langUser = useUserLanguage();
  const [tab, setTab] = useState(0);



  if (isLoading) return <>....</>

  function bytesToMegabytes(bytes: number) {
    const megabytes = bytes / (1024 * 1024);
    return megabytes.toFixed(2) + " MB";
  }
  const columns: GridColDef<PageCollectionItemAttachment>[] = [
    { field: 'id', headerName: 'ID', headerClassName: 'text-blue-500', width: 200, filterable: false, pinnable: true },
    {
      field: 'name',
      headerName: 'name',
      headerClassName: 'text-blue-500',
      width: 400,
    },
    {
      field: 'size',
      headerName: 'Size',
      headerClassName: 'text-blue-500',
      width: 90,
      renderCell(params) {
        const fileSizeInMB = bytesToMegabytes(parseInt(params.row.size));
        return fileSizeInMB;
      }
    },
    {
      field: 'type',
      headerName: 'Type',
      headerClassName: 'text-blue-500',
      width: 100,

      renderCell(params) {
        return <Chip className="mr-2" label={params.row.type} />
      }
    },

    {
      field: 'createdAt',
      headerName: t('createdAt'),
      headerClassName: 'text-blue-500',
      type: 'Date',
      width: 100,
      valueGetter(params) {
        return new Date(params.value as unknown as number);
      }
    },
    {
      field: 'updatedAt',
      headerName: t('updatedAt'),
      headerClassName: 'text-blue-500',
      type: 'Date',
      width: 100,
      valueGetter(params) {
        return new Date(params.value as unknown as number);
      }
    }
  ];

  const infoItem = data?.translations.find((x) => x.langId === LanguageId) ?? data?.translations[0];
  const infoPage = data?.page.pageInfo.find((x) => x.languageId === LanguageId) ?? data?.page.pageInfo[0];

  return (
    <>
      <div className="w-full bg-white px-5 pb-10 pt-10 shadow shadow-gray-400">
        <Tabs value={tab} onChange={(e, newVal) => setTab(newVal as number)}>
          <Tab label={t('details')} />
          <Tab label={t('Attached')} />
        </Tabs>
        <TabPanel value={tab} index={0} className="h-full">
          <TableContainer component={Paper} className="w-full p-4">
            <Table aria-label="simple table">
              <TableHead>
                <TableRow>
                  <TableCell colSpan={3}>{t('ContentDetails')}</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                <TableRow>
                  <TableCell align="left">ID</TableCell>
                  <TableCell align="left">{data?.id ?? ''}</TableCell>
                </TableRow>
                <TableRow>
                  <TableCell align="left">{t('Translations')}</TableCell>
                  <TableCell align="left">
                    {data?.translations.map((l, i) => (
                      <Chip className="mr-2" key={i} label={l.lang.name} />
                    ))}
                  </TableCell>
                </TableRow>
                <TableRow>
                  <TableCell align="left">{t('title')}</TableCell>
                  <TableCell align="left" className='quill-content'>{parse(infoItem?.title ?? '')}</TableCell>
                </TableRow>
                <TableRow>
                  <TableCell align="left">{t('body')}</TableCell>
                  <TableCell align="left" className='quill-content'>{parse(infoItem?.body ?? '')}</TableCell>
                </TableRow>
                <TableRow>
                  <TableCell align="left">{t('position')}</TableCell>
                  <TableCell align="left">
                    {data?.position ?? ''}
                  </TableCell>
                </TableRow>
                <TableRow>
                  <TableCell align="left">{t('pageName')}</TableCell>
                  <TableCell align="left">
                    <Link
                      href={`/${data?.page.path ?? ''}`}
                      target="_blank"
                      className="text-blue-700 hover:text-orange-500"
                    >
                      {infoPage?.name ?? ''}
                    </Link>
                  </TableCell>
                </TableRow>
                <TableRow>
                  <TableCell align="left">{t('createArt')}</TableCell>
                  <TableCell align="left">{DateTimeFormat(new Date(data?.createdAt as unknown as string), langUser[1])}</TableCell>
                </TableRow>
                <TableRow>
                  <TableCell align="left">{t('updateArt')}</TableCell>
                  <TableCell align="left">{DateTimeFormat(new Date(data?.updatedAt as unknown as string), langUser[1])}</TableCell>
                </TableRow>
              </TableBody>
            </Table>
          </TableContainer>
        </TabPanel>
        <TabPanel value={tab} index={1} className="h-full">
          {data?.attachments && (
            <div className="h-full min-h-fit w-full bg-white " style={{ height: 500 }}>
              <DataGridPremium
                rows={data?.attachments}
                columns={columns}
                pagination
                localeText={localeText}
                checkboxSelection
                rowCount={data?.attachments.length ?? 0}
                columnVisibilityModel={{
                  state: false
                }}
                componentsProps={{
                  filterPanel: { sx: { maxWidth: "90vw" } }
                }}
                components={{ Toolbar: Toolbar }}
              />
            </div>
          )}

        </TabPanel>
      </div>
    </>
  );

};

export default withLanguage(ViewArchiveItem);
