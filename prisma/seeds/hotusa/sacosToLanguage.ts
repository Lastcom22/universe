/* eslint-disable @typescript-eslint/no-unsafe-call */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable @typescript-eslint/no-misused-promises */
import { type Prisma, PrismaClient } from '@prisma/client';
import sacos from '../data/hotusa/sacos.json';

const prisma = new PrismaClient();

async function main() {
  const createSacosToTranlationsFormat: Prisma.BagToLanguageCreateManyInput[] = sacos.map((s) => ({
    bagId: s.id.toString(),
    description: s.internal_name,
    name: s.name,
    languageId: 'clwtejmdu0000vezwc6pxywxh'
  }));

  const createTranlationsBags = await prisma.bagToLanguage.createMany({
    data: createSacosToTranlationsFormat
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
