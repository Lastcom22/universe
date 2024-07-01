/* eslint-disable @typescript-eslint/no-unsafe-call */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable @typescript-eslint/no-misused-promises */
import { type Prisma, PrismaClient } from '@prisma/client';
import ideaTags from '../../data/hotusa/actualizacion/tags.json';

const prisma = new PrismaClient();

async function main() {
  const createIdeaTagsFormat: Prisma.IdeaTagCreateManyInput[] = ideaTags.map((t) => ({
    name: t.name,
    id: t.id.toString()
  }));

  const createTagsIdea = await prisma.ideaTag.createMany({
    data: createIdeaTagsFormat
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
