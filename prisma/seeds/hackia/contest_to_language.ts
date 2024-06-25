/* eslint-disable @typescript-eslint/no-unsafe-call */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable @typescript-eslint/no-misused-promises */

// clwtejmdu0000vezwc6pxywxh lang ID

import { type Prisma, PrismaClient } from '@prisma/client';
import contests from '../data/hackia/concursos.json';

const prisma = new PrismaClient();

const createContestToLanguageFormat: Prisma.ContestToLanguageCreateManyInput[] = contests.map((c) => ({
    contestId: c.id.toString(),
    languageId: 'clxnjby3m0000vessjfekfbxb',
    additionalInformation: c.extra_info,
    description: c.description,
    title: c.title
  }));

async function main() {


  const createToLangContest = await prisma.contestToLanguage.createMany({
    data: createContestToLanguageFormat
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
