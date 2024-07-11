/* eslint-disable @typescript-eslint/no-unsafe-call */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable @typescript-eslint/no-misused-promises */
import { type Prisma, PrismaClient } from '@prisma/client';
import abuseReportType from '../data/santalucia/abuse_report_types.json';

const prisma = new PrismaClient();

async function main() {
  const abuseReportTypeFormat: Prisma.AbuseReportTypeCreateManyInput[] = abuseReportType.map((a) => ({
   id: a.id.toString(),
   typeName: a.type_name ?? '',
   active: true,
   createdAt: new Date(a.created_at),
   updatedAt: new Date(a.updated_at)
  }));

  const createAbuseReports = await prisma.abuseReportType.createMany({
    data: abuseReportTypeFormat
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
