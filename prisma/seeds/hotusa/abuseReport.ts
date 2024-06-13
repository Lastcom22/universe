/* eslint-disable @typescript-eslint/no-unsafe-call */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable @typescript-eslint/no-misused-promises */
import { type Prisma, PrismaClient } from '@prisma/client';
import abuseReportData from '../data/hotusa/abuseReport.json';

const prisma = new PrismaClient();

async function main() {
  const abuseReport: Prisma.AbuseReportCreateManyInput[] = abuseReportData.map((a) => ({
   type: 'IDEA',
   status: a.status === 1 ? 'DENOUNCED' : a.status === 2 ? 'DELETE' : 'DENOUNCED',
   Managed: a.changed_by ? true : false,
   active: true,
   ManagedId: '1',
   id: a.id.toString(),
   ideaId: a.abuse_reportable_id.toString()

  }));

  const createAbuseReports = await prisma.abuseReport.createMany({
    data: abuseReport
  });

  console.log('Data migration completed.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
