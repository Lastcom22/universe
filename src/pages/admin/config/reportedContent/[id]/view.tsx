import { getUserLocaleMessages } from '@/utils/messages';
import { type GetServerSidePropsContext } from 'next';
import { type ReactElement } from 'react';
import Layout from '@/layout';
import { GUARDS, LAYOUT } from '@/constants';
import type { AbuseReport, AbuseReportType, AbuseReportTypeToLanguage, Complaints, User } from '@prisma/client';
import { prisma } from '@/server/db';
import { get } from '@vercel/edge-config';
import { env } from '@/env.mjs';
import AbuseReportView from '@/components/admin/config/abuseReport/AbuseReportView';

export type complaintsFull = Complaints & {
  abuseReportType: AbuseReportType & { abuseReportTypeInfo: AbuseReportTypeToLanguage[] };
  userReport: User;
  abuseReport: AbuseReport & { ManagedBy?: User };
};

function Page({ report }: { report: complaintsFull[] }) {
  return <AbuseReportView report={report} />;
}

Page.getLayout = function getLayout(page: ReactElement) {
  return (
    <Layout namePage="settings" variant={LAYOUT.cms} guard={GUARDS.BACKOFFICE}>
      {page}
    </Layout>
  );
};

Page.messages = ['AdminConfig', ...Layout.messages];

export default Page;

export async function getServerSideProps(context: GetServerSidePropsContext) {
  const messages = await getUserLocaleMessages(context, Page.messages);
  const setting = await get(env.NEXT_PUBLIC_CONFIG_CLIENT);
  const { id } = context.query;

  const complaintsData = await prisma.complaints.findMany({
    where: {
      abuseReportId: id as string
    },
    include: {
      abuseReportType: {
        include: {
          abuseReportTypeInfo: true
        }
      },
      userReport: true,
      abuseReport: {
        include: {
          ManagedBy: true
        }
      }
    }
  });

  if (!complaintsData) {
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
      report: complaintsData.map((rep) => ({
        ...rep,
        createdAt: rep.createdAt.getTime() ?? null,
        updatedAt: rep.updatedAt.getTime() ?? null,
        abuseReportType: {
          ...rep.abuseReportType,
          createdAt: rep.createdAt.getTime() ?? null,
          updatedAt: rep.updatedAt.getTime() ?? null
        },
        userReport: {
          ...rep.userReport,
          emailVerified: rep.userReport?.emailVerified?.getTime() ?? null,
          lastConnectionAt: rep.userReport?.lastConnectionAt?.getTime() ?? null,
          passwordUpdatedAt: rep.userReport?.passwordUpdatedAt?.getTime() ?? null,
          createdAt: rep.userReport?.createdAt.getTime() ?? null,
          updatedAt: rep.userReport?.updatedAt.getTime() ?? null
        },
        abuseReport: {
          ...rep.abuseReport,
          ManagedBy: {
            ...rep.abuseReport.ManagedBy,
            emailVerified: rep.abuseReport.ManagedBy?.emailVerified?.getTime() ?? null,
            lastConnectionAt: rep.abuseReport.ManagedBy?.lastConnectionAt?.getTime() ?? null,
            passwordUpdatedAt: rep.abuseReport.ManagedBy?.passwordUpdatedAt?.getTime() ?? null,
            createdAt: rep.abuseReport.ManagedBy?.createdAt.getTime() ?? null,
            updatedAt: rep.abuseReport.ManagedBy?.updatedAt.getTime() ?? null
          }
        }
      }))
    }
  };
}
