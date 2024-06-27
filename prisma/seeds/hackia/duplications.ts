/* eslint-disable @typescript-eslint/no-unsafe-call */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable @typescript-eslint/no-misused-promises */
import { type Prisma, PrismaClient } from '@prisma/client';
import duplicates from '../data/hackia/duplications.json';

const prisma = new PrismaClient();

async function main() {
  const duplicateFormat: Prisma.IdeasDuplicateCreateManyInput[] = duplicates.map((d) => ({
       mainIdeaId: d.original_id.toString(),
       duplicateIdeaId: d.duplicate_id.toString(),
       id: d.id.toString()
  }));

  const createReports = await prisma.ideasDuplicate.createMany({
    data: duplicateFormat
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
