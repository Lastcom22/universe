/* eslint-disable @typescript-eslint/no-misused-promises */
import { PrismaClient } from '@prisma/client';
import contributions from '../data/hotusa/contributions.json';

const prisma = new PrismaClient();
const BATCH_SIZE = 100; // Tamaño del lote, ajusta según tus necesidades

type Contribution = {
  comment_id: number;
  ignored_at: string | null;
  accepted_at: string | null;
};

async function main() {
  const updateEntries = contributions.map((c: Contribution) => ({
    where: { id: c.comment_id.toString() },
    data: {
      isContribution: c.ignored_at ? false : true,
      accepted: c.accepted_at ? true : false,
    },
  }));

  for (let i = 0; i < updateEntries.length; i += BATCH_SIZE) {
    const batch = updateEntries.slice(i, i + BATCH_SIZE);

    const updatePromises = batch.map((updateEntry) =>
      prisma.comment.update(updateEntry)
    );

    await Promise.all(updatePromises);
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
