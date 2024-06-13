/* eslint-disable @typescript-eslint/no-unsafe-call */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable @typescript-eslint/no-misused-promises */
import { PrismaClient } from '@prisma/client';
import similarity_reports from '../data/hotusa/similar_report.json';

const prisma = new PrismaClient();
const BATCH_SIZE = 100; // Ajusta el tamaño del lote según sea necesario

async function main() {
  const updatePromises = [];

  for (let i = 0; i < similarity_reports.length; i += BATCH_SIZE) {
    const batch = similarity_reports.slice(i, i + BATCH_SIZE);

    const batchPromises = batch.map((r) =>
      prisma.idea.updateMany({
        where: {
          id: r.reported_idea_id.toString(),
        },
        data: {
          reportDuplicate: true,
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
