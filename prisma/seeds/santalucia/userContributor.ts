/* eslint-disable @typescript-eslint/no-unsafe-call */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable @typescript-eslint/no-misused-promises */
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();
const BATCH_SIZE = 100; // Tamaño del lote, ajusta según tus necesidades

async function main() {
  const contributions = await prisma.comment.findMany({
    where: {
      isContribution: true,
      accepted: true,
      active: true,
    },
  });

  for (let i = 0; i < contributions.length; i += BATCH_SIZE) {
    const batch = contributions.slice(i, i + BATCH_SIZE);

    const updatePromises = batch.map((contri) =>
      prisma.idea.update({
        where: {
          id: contri.ideaId,
        },
        data: {
          contributor: {
            connect: {
              id: contri.userId,
            },
          },
        },
      })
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
