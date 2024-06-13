/* eslint-disable @typescript-eslint/no-unsafe-call */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable @typescript-eslint/no-misused-promises */
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();
const BATCH_SIZE = 100; // Ajusta el tamaño del lote según sea necesario

async function main() {
  // Obtener todas las ideas y contar las suscripciones con hard: true
  const ideas = await prisma.idea.findMany({
    select: {
      id: true,
      _count: {
        select: {
          subscriptions: {
            where: {
              hard: true,
            },
          },
        },
      },
    },
  });

  const updateData = ideas.map((idea) => ({
    id: idea.id,
    totalLikes: idea._count.subscriptions,
  }));

  // Dividir las actualizaciones en lotes
  for (let i = 0; i < updateData.length; i += BATCH_SIZE) {
    const batch = updateData.slice(i, i + BATCH_SIZE);

    const updatePromises = batch.map((idea) =>
      prisma.idea.update({
        where: { id: idea.id },
        data: { totalLikes: idea.totalLikes },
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
