/* eslint-disable @typescript-eslint/no-unsafe-call */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable @typescript-eslint/no-misused-promises */
import { type Prisma, PrismaClient } from '@prisma/client';
import abuseReportType from '../data/hotusa/abuseReportType.json';

const prisma = new PrismaClient();

async function main() {
  const abuseReportTypeFormat: Prisma.AbuseReportTypeToLanguageCreateManyInput[] = abuseReportType.map((a) => ({
     abuseReportTypeId: a.id.toString(),
     languageId: 'clwtejmdu0000vezwc6pxywxh',
     title: a.name
  }));

  const createAbuseReportsTypeTranslations = await prisma.abuseReportTypeToLanguage.createMany({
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
