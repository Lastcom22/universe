/* eslint-disable @typescript-eslint/no-unsafe-call */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable @typescript-eslint/no-misused-promises */
import { type Prisma, PrismaClient } from '@prisma/client';
import categories from '../data/hotusa/categories.json';

const prisma = new PrismaClient();

async function main() {
  const createCategoryFormat: Prisma.CategoryCreateManyInput[] = categories.map((c) => ({
   id: c.id.toString(),
   name: c.name,
   color: '#3ba0a4',
   createdAt: new Date(c.created_at),
   image: '/assets/images/goals.png',
   contestExclusive: c.concurso_exclusive,
   selectable: c.selectable_in_front,
   roomExclusive: false
  }));

  const createCategories = await prisma.category.createMany({
    data: createCategoryFormat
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
