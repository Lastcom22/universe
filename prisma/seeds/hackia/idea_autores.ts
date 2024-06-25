/* eslint-disable @typescript-eslint/no-unsafe-call */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable @typescript-eslint/no-misused-promises */
import { PrismaClient } from '@prisma/client';
import autores from '../data/hackia/authorsIdea.json';

const prisma = new PrismaClient();
const BATCH_SIZE = 1000;

async function main() {
  const autorConnections = autores.map((autor) => ({
      Ideaid: autor.idea_id.toString(),
      userId: autor.user_id.toString(),
    }));

  for (let i = 0; i < autorConnections.length; i += BATCH_SIZE) {
    const batch = autorConnections.slice(i, i + BATCH_SIZE);

    const updatePromises = batch.map((autor) =>
      prisma.idea.update({
        where: { id: autor.Ideaid },
        data: { authors: { connect: { id: autor.userId } } },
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
