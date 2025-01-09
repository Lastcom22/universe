import { useTranslations } from 'next-intl';
import {
    DataGridPremium,
    type GridValueFormatterParams,
    type GridColDef,
    useGridApiRef,
    useKeepGroupedColumnsHidden
  } from '@mui/x-data-grid-premium';
import type { AbuseReportType, AbuseReportTypeToLanguage, User } from '@prisma/client';

import { type complaintsFull } from '@/pages/admin/config/reportedContent/[id]/view';
import withLanguage, { type WithLanguageProps } from '@/hof/withLanguage';
import LangDataGrid from '@/utils/lang-datagrid/langDataGrid';
import DateTimeFormat from '@/utils/dates/DateTimeFormat';
import useUserLanguage from '@/hooks/useUserLanguage';

const AbuseReportView = ({ report, getLanguageId }: { report: complaintsFull[] } & WithLanguageProps) => {
  const langId = getLanguageId();
  const langUser = useUserLanguage();

  const apiRef = useGridApiRef();
  const initialState = useKeepGroupedColumnsHidden({
    apiRef,
    initialState: {}
  });

  const localeText = LangDataGrid();

  const t = useTranslations('AdminConfig.ConfigAbuseReport.viewComplaints');

  const AbuseReport = report[0]?.abuseReport;

  const columns: GridColDef<complaintsFull>[] = [
    {
      field: 'abuseReportType',
      headerName: t('typeTab'),
      width: 200,
      valueFormatter(params: GridValueFormatterParams<AbuseReportType & { abuseReportTypeInfo: AbuseReportTypeToLanguage[] }>) {
        return (
          params.value.abuseReportTypeInfo.find((abuT) => abuT.languageId === langId)?.title ?? params.value.abuseReportTypeInfo[0]?.title
        );
      }
    },
    {
      field: 'reason',
      headerName: t('reason'),
      width: 180
    },
    {
      field: 'userReport',
      headerName: t('userReport'),
      width: 240,
      valueFormatter(params: GridValueFormatterParams<User>) {
        return params.value.email;
      }
    },
    {
      field: 'createdAt',
      headerName: t('createdAt'),
      width: 240,
      valueGetter(params) {
        return params.value ? DateTimeFormat(new Date(params.value as unknown as number), langUser[1]) : "";
      }
    }
  ];

  return (
    <>
      <h4 className="items-start justify-start">{t('title')}</h4>
      <div className="h-full min-h-fit w-full bg-white sm:flex" style={{ height: 500 }}>
        <div className="sm:flex-1">
          <DataGridPremium
            componentsProps={{
              filterPanel: { sx: { maxWidth: '90vw' } }
            }}
            apiRef={apiRef}
            localeText={localeText}
            rows={report}
            loading={false}
            columns={columns}
            initialState={initialState}
            pagination
          />
        </div>
        <div className="max-sm:my-9">
          <div className="justify-center">
            <div className="items-center p-6">{t('element')}</div>
            <hr />
            <div className="p-5 ">
              <div className="my-4">
                <b>{t('type')}</b> {AbuseReport?.type}
              </div>
              <div className="my-4">
                <b>{t('status')}</b> {AbuseReport?.status}
              </div>
              <div className="my-4">
                <b>{t('managedBy')}</b> {AbuseReport?.ManagedBy?.name}
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default withLanguage(AbuseReportView);