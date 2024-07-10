/* eslint-disable @typescript-eslint/no-misused-promises */
import { PrismaClient } from '@prisma/client';
import categoryContest from '../data/santalucia/category_contest.json';

const prisma = new PrismaClient();
const BATCH_SIZE = 50; // Tamaño del lote, ajusta según tus necesidades

type CategoryContest = {
  id: number;
  concurso_id: number;
  category_id: number;
  created_at: string;
  updated_at: string;
};

async function main() {
  const categoryContestData: CategoryContest[] = categoryContest;

  for (let i = 0; i < categoryContestData.length; i += BATCH_SIZE) {
    const batch = categoryContestData.slice(i, i + BATCH_SIZE);

    const updatePromises = batch.map(async (item) => {
      // Validar que los IDs existen antes de intentar conectar
      const contestExists = await prisma.contest.findUnique({
        where: { id: item.concurso_id.toString() },
      });

      const categoryExists = await prisma.category.findUnique({
        where: { id: item.category_id.toString() },
      });

      if (contestExists && categoryExists) {
        return prisma.contest.update({
          where: { id: item.concurso_id.toString() },
          data: {
            categories: {
              connect: { id: item.category_id.toString() },
            },
          },
        });
      } else {
        console.warn(`Skipping connection for contest ID ${item.concurso_id} and category ID ${item.category_id} because one of them does not exist.`);
        return null;
      }
    });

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
