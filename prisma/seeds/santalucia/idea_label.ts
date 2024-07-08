/* eslint-disable @typescript-eslint/no-unsafe-call */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable @typescript-eslint/no-misused-promises */
import { type Prisma, PrismaClient } from '@prisma/client';
import ideaTags from '../data/santalucia/idea_label.json';

const prisma = new PrismaClient();

async function main() {
  const createIdeaTagsFormat: Prisma.TagsCreateManyInput[] = ideaTags.map((t) => ({
    name: t.text,
    color: t.background_color,
    createdAt: new Date(t.created_at),
    updatedAt: new Date(t.updated_at),
    id: t.id.toString()
  }));

  const createTagsIdea = await prisma.tags.createMany({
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
