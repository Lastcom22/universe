/* eslint-disable @typescript-eslint/no-unsafe-call */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable @typescript-eslint/no-misused-promises */
import { PrismaClient } from '@prisma/client';
import ideasEnSaco from '../data/hotusa/ideasEnSaco.json';

const prisma = new PrismaClient();
const BATCH_SIZE = 100; 

async function main() {
  const updatePromises = [];

  for (let i = 0; i < ideasEnSaco.length; i += BATCH_SIZE) {
    const batch = ideasEnSaco.slice(i, i + BATCH_SIZE);

    const batchPromises = batch.map((saco) =>
      prisma.idea.update({
        where: {
          id: saco.idea_id.toString(),
        },
        data: {
          bagId: saco.selective_category_id.toString(),
        },
      })
    );

    updatePromises.push(...batchPromises);

    await Promise.all(batchPromises);
    console.log(`Processed batch ${i / BATCH_SIZE + 1}`);
  }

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
