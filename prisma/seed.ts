/* eslint-disable @typescript-eslint/no-unsafe-call */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable @typescript-eslint/no-misused-promises */
import { type Prisma, PrismaClient } from '@prisma/client';
import valueExtrafieldsData from './seeds/data/hackia/valueExtraFieldIdea.json';

const prisma = new PrismaClient();

async function main() {
  const extrafieldValueFormat: Prisma.ValueExtraFieldCreateManyInput[] = [];

  for (const v of valueExtrafieldsData) {
    const existingIdea = await prisma.idea.findUnique({
      where: { id: v.idea_id.toString() },
    });

    if (existingIdea) {
      extrafieldValueFormat.push({
        ideaId: v.idea_id.toString(),
        value: v.value,
        createdAt: new Date(v.created_at),
        updatedAt: new Date(v.updated_at),
        ideaExtraFieldId: v.idea_extra_field_id.toString(),
      });
    } else {
      console.log(`Idea not found: ${v.idea_id}`);
    }
  }

  if (extrafieldValueFormat.length > 0) {
    await prisma.valueExtraField.createMany({
      data: extrafieldValueFormat,
    });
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
