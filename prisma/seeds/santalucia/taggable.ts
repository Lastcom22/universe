/* eslint-disable @typescript-eslint/no-unsafe-call */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable @typescript-eslint/no-misused-promises */
import { PrismaClient, type Prisma } from '@prisma/client';
import taggings from '../data/santalucia/taggable.json';

const prisma = new PrismaClient();
const BATCH_SIZE = 1000; // Tamaño del lote, ajusta según tus necesidades

async function main() {
  const tagConnections = taggings
    .filter((t) => t.taggable_type === 'Idea')
    .map((tagging) => ({
      id: tagging.tag_id.toString(),
      ideaId: tagging.taggable_id.toString(),
    }));

  for (let i = 0; i < tagConnections.length; i += BATCH_SIZE) {
    const batch = tagConnections.slice(i, i + BATCH_SIZE);

    const updatePromises = batch.map((tagging) =>
      prisma.ideaTag.update({
        where: { id: tagging.id },
        data: { ideas: { connect: { id: tagging.ideaId } } },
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
