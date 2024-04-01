/* eslint-disable @typescript-eslint/no-misused-promises */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-return */
import { GUARDS, LAYOUT } from '@/constants';
import Layout from '@/layout';
import { api } from '@/utils/api';
import { getUserLocaleMessages } from '@/utils/messages';
import { type GetServerSidePropsContext } from 'next';
import { useState, type ReactElement } from 'react';
import { prisma } from '@/server/db';
import Admin from '..';
import { GridActionsCellItem, GridToolbar, GridToolbarContainer, useGridApiRef } from '@mui/x-data-grid-premium';
import { DataGridPremium, useKeepGroupedColumnsHidden, type GridColDef } from '@mui/x-data-grid-premium';
import {
  type AbuseReport,
  type User,
  type Comment,
  type Idea,
  type IdeaToLanguage,
  TypeItemReport,
  type Language,
  StatusItemReport,
  type Complaints
} from '@prisma/client';
import { useTranslations } from 'next-intl';
import { useRouter } from 'next/router';
import Link from 'next/link';
import useLocalizeOrDefault from '@/hooks/useLocalizeOrDefault';
import { Button } from '@mui/material';
import LangDataGrid from '@/utils/lang-datagrid/langDataGrid';
import { env } from '@/env.mjs';
import { get } from '@vercel/edge-config';

type abuseReport = AbuseReport & {
  User: User | null;
  ManagedBy: User | null;
  Comment: Comment | null;
  idea: (Idea & { ideaInfo: (IdeaToLanguage & { language: Language })[] }) | null;
  Complaints: Complaints[];
};

const ConfigAbuseReport = ({ abuseReport }: { abuseReport: abuseReport[] }) => {
  const t = useTranslations('AdminConfig.ConfigAbuseReport');
  const router = useRouter();
  const localeText = LangDataGrid();

  const reviewed = router.query.reviewed;

  const ingored = api.abuseReport.manager.useMutation();
  const deleteCommentMutate = api.comment.delete.useMutation();
  const deleteMutationIdea = api.ideas.delete.useMutation();
  const blockUser = api.users.update.useMutation();

  const [fiterData, setFilterData] = useState(
    reviewed ? abuseReport?.filter((abus) => abus.Managed) : abuseReport?.filter((abus) => !abus.Managed)
  );
  const [activeButton, setActiveButton] = useState(reviewed ? true : false);

  const translate = useLocalizeOrDefault();

  const apiRef = useGridApiRef();
  const initialState = useKeepGroupedColumnsHidden({
    apiRef,
    initialState: {}
  });
  const tId = t('fieldId');
  const tType = t('fieldType');
  const tfieldElement = t('fieldElement');
  const tFieldStatus = t('fieldStatus');
  const tFieldManaged = t('fieldManaged');
  const tFieldReason = t('fieldReason');
  const tFieldComplaints = t('fieldComplaints');
  const tFieldAction = t('fieldAction');

  const managerReportDelete = (reportId: string) => {
    ingored
      .mutateAsync({
        id: reportId,
        status: 'DELETE'
      })
      .then(() => router.reload())
      .catch((err) => console.log(err));
  };

  const deleteElements = (type: TypeItemReport, id: string, Comment: Comment | null, reportId: string) => {
    const confirm = window.confirm(t('confirmed'));
    if (confirm) {
      if (type === 'COMMENT' && Comment) {
        deleteCommentMutate
          .mutateAsync({
            commentId: id,
            ideaId: Comment.ideaId
          })
          .then(() => managerReportDelete(reportId))
          .catch((err) => console.log(err));
      } else if (type === 'IDEA') {
        deleteMutationIdea
          .mutateAsync({
            id
          })
          .then(() => managerReportDelete(reportId))
          .catch((err) => console.log(err));
      } else {
        blockUser
          .mutateAsync({
            id,
            isBlocked: true
          })
          .then(() => managerReportDelete(reportId))
          .catch((err) => console.log(err));
      }
    }
  };

  const ignoredReport = (id: string) => {
    const confirm = window.confirm(t('confirmed'));
    if (confirm) {
      ingored
        .mutateAsync({
          id,
          status: 'IGNORED'
        })
        .then(() => router.reload())
        .catch((err) => console.log(err));
    }
  };

  const columns: GridColDef<abuseReport>[] = [
    { field: 'id', headerName: tId, width: 190 },
    {
      field: 'type',
      headerName: tType,
      width: 110,
      type: 'singleSelect',
      valueOptions() {
        return [
          { value: TypeItemReport.COMMENT, label: t('comment') },
          { value: TypeItemReport.IDEA, label: t('idea') },
          { value: TypeItemReport.USER, label: t('user') }
        ];
      }
    },
    {
      field: 'Report',
      headerName: tfieldElement,
      width: 200,
      filterable: false,
      renderCell(params) {
        if (params.row.type === 'COMMENT' && params.row.Comment) {
          const comment = params.row.Comment?.body;
          return (
            <Link href={`/admin/comments?id=${params.row.commentId ?? ''}`} className="hover:text-secondary">
              {comment}
            </Link>
          );
        } else if (params.row.type === 'IDEA' && params.row.idea) {
          const translated = translate<IdeaToLanguage & { language: Language }>(params.row.idea);
          return (
            <Link href={`/admin/ideas/${params.row.ideaId ?? ''}`} className="hover:text-secondary">
              {translated.title}
            </Link>
          );
        } else if (params.row.type === 'USER' && params.row.User) {
          const userName = params.row.User.name;
          return (
            <Link href={`/admin/users/${params.row.userId ?? ''}/view`} className="hover:text-secondary">
              {userName}
            </Link>
          );
        }
      }
    },
    {
      field: 'status',
      headerName: tFieldStatus,
      width: 120,
      type: 'singleSelect',
      valueOptions() {
        return [
          { value: StatusItemReport.DELETE, label: t('DELETE') },
          { value: StatusItemReport.IGNORED, label: t('IGNORED') },
          { value: StatusItemReport.DENOUNCED, label: t('DENOUNCED') }
        ];
      }
    },
    {
      field: 'ManagedBy',
      headerName: tFieldManaged,
      width: 200,
      filterable: false,
      renderCell(params) {
        return params.value?.name ?? '';
      }
    },
    {
      field: 'userReport',
      headerName: tFieldReason,
      width: 200,
      filterable: false,
      renderCell(params) {
        return params.row.Managed ? (params.row.Complaints?.map((r) => r.reason) || []).join(', ') : '';
      }
    },
    {
      field: 'Complaints',
      headerName: tFieldComplaints,
      width: 90,
      filterable: false,
      renderCell(params) {
        return (
          <Link href={`/admin/config/reportedContent/${params.row.id ?? ''}/view`} className="hover:text-secondary">
            {params.row.Complaints.length}
          </Link>
        );
      }
    },
    {
      field: 'actions',
      headerName: tFieldAction,
      type: 'actions',
      getActions(params) {
        const type = params.row.type;
        const id = type === 'COMMENT' ? params.row.commentId : type === 'IDEA' ? params.row.ideaId : params.row.userId;
        if (!id) return [];
        if (params.row.Managed) {
          return [
            <GridActionsCellItem
              showInMenu
              key={'ver'}
              label={t('view')}
              onClick={() => router.push(`/admin/config/reportedContent/${params.row.id}/view`)}
            />
          ];
        } else {
          return [
            <GridActionsCellItem
              showInMenu
              key={'ver'}
              label={t('view')}
              onClick={() => router.push(`/admin/config/reportedContent/${params.row.id}/view`)}
            />,
            <GridActionsCellItem showInMenu key={'ignored'} label={t('ignore')} onClick={() => ignoredReport(params.row.id)} />,
            <GridActionsCellItem
              showInMenu
              key={'delete'}
              label={type === 'USER' ? t('userBlock') : t('delete')}
              onClick={() => deleteElements(type, id, params.row.Comment, params.row.id)}
            />
          ];
        }
      }
    }
  ];

  const filterReports = (manager: boolean) => {
    setFilterData(abuseReport?.filter((abuse) => abuse.Managed === manager));
    setActiveButton(manager);
  };

  const CustomToolbar = () => {
    return (
      <GridToolbarContainer className="flex items-center justify-between">
        <GridToolbar />
        <div className="flex items-start">
          <Button variant="text" className={` ${!activeButton ? 'bg-blue-400 text-white hover:bg-blue-800' : 'hover:bg-blue-800 hover:text-white'}`} onClick={() => filterReports(false)}>{`${t(
            'Pending'
          )}(${abuseReport.filter((report) => !report.Managed).length})`}</Button>
          <Button variant="text" className={activeButton ? 'bg-blue-400 text-white hover:bg-blue-800' : 'hover:bg-blue-800 hover:text-white'} onClick={() => filterReports(true)}>{`${t(
            'Reviewed'
          )}(${abuseReport.filter((report) => report.Managed).length})`}</Button>
        </div>
      </GridToolbarContainer>
    );
  };

  return (
    <>
      <div className="h-full min-h-fit w-full bg-white" style={{ height: 500 }}>
        <DataGridPremium
          apiRef={apiRef}
          localeText={localeText}
          rows={fiterData ?? []}
          columns={columns}
          initialState={initialState}
          pagination
          components={{ Toolbar: CustomToolbar }}
        />
      </div>
    </>
  );
};

export default ConfigAbuseReport;
ConfigAbuseReport.messages = ['AdminConfig', ...Admin.messages, ...Layout.messages];
ConfigAbuseReport.getLayout = function getLayout(page: ReactElement) {
  return (
    <Layout namePage='settings' variant={LAYOUT.cms} guard={GUARDS.BACKOFFICE}>
      {page}
    </Layout>
  );
};

export async function getServerSideProps(context: GetServerSidePropsContext) {
  const messages = await getUserLocaleMessages(context, ConfigAbuseReport.messages);
  const setting = await get(env.NEXT_PUBLIC_CONFIG_CLIENT);
  const data = await prisma.abuseReport.findMany({
    where: {
      active: true
    },
    include: {
      ManagedBy: true,
      Comment: true,
      idea: {
        include: {
          ideaInfo: {
            include: {
              language: true
            }
          }
        }
      },
      User: true,
      Complaints: true
    }
  });

  if (!data) {
    return {
      redirect: {
        permanent: false,
        destination: '/404'
      }
    };
  }

  return {
    props: {
      messages,
      setting,
      abuseReport: data.map((report) => ({
        ...report,
        ManagedBy: {
          ...report.ManagedBy,
          emailVerified: report.ManagedBy?.emailVerified?.getTime() ?? null,
          passwordUpdatedAt: report.ManagedBy?.passwordUpdatedAt?.getTime() ?? null,
          createdAt: report.ManagedBy?.createdAt?.getTime() ?? null,
          updatedAt: report.ManagedBy?.updatedAt?.getTime() ?? null
        },
        Comment: {
          ...report.Comment,
          createdAt: report.Comment?.createdAt?.getTime() ?? null
        },
        idea: {
          ...report.idea,
          createdAt: report.idea?.createdAt?.getTime() ?? null,
          updatedAt: report.idea?.updatedAt?.getTime() ?? null
        },
        User: {
          ...report.User,
          emailVerified: report.User?.emailVerified?.getTime() ?? null,
          passwordUpdatedAt: report.User?.passwordUpdatedAt?.getTime() ?? null,
          createdAt: report.User?.createdAt?.getTime() ?? null,
          updatedAt: report.User?.updatedAt?.getTime() ?? null
        },
        Complaints: report.Complaints.map((comp) => ({
          ...comp,
          createdAt: comp.createdAt?.getTime() ?? null,
          updatedAt: comp.updatedAt?.getTime() ?? null
        }))
      }))
    }
  };
}
