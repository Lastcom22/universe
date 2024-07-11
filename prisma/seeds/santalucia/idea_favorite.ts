/* eslint-disable @typescript-eslint/no-misused-promises */
import { PrismaClient, type Prisma } from '@prisma/client';
import bookmarked from '../data/santalucia/bookmarked.json';
import userDelete from '../data/santalucia/missing_user_ids_bookmarked.json';

const prisma = new PrismaClient();
const BATCH_SIZE = 100; // Tamaño del lote, ajusta según tus necesidades


async function main() {
  const ideaSubscriptionFormat: Prisma.IdeaSubscriptionCreateManyInput[] = bookmarked.filter((b)=> !userDelete.includes(b.user_id)).map((i) => ({
    ideaId: i.idea_id.toString(),
    userId: i.user_id.toString(),
    active: true,
    hard: true,
  }));

  const upsertEntries = bookmarked.filter((b)=> !userDelete.includes(b.user_id)).map((i) => ({
    where: {
      userId_ideaId: {
        userId: i.user_id.toString(),
        ideaId: i.idea_id.toString(),
      },
    },
    update: {
      hasLiked: true,
    },
    create: {
      userId: i.user_id.toString(),
      ideaId: i.idea_id.toString(),
      hasView: true,
      comment: false,
      hasLiked: true,
      hasVoted: false,
    },
  }));

  // Insertar en IdeaSubscription en lotes
  for (let i = 0; i < ideaSubscriptionFormat.length; i += BATCH_SIZE) {
    const batch = ideaSubscriptionFormat.slice(i, i + BATCH_SIZE);

    await prisma.ideaSubscription.createMany({
      data: batch,
      skipDuplicates: true,
    });

    console.log(`Processed batch ${i / BATCH_SIZE + 1} for IdeaSubscription`);
  }

  // Realizar upsert en IdeaToUser en lotes
  for (let i = 0; i < upsertEntries.length; i += BATCH_SIZE) {
    const batch = upsertEntries.slice(i, i + BATCH_SIZE);

    const upsertPromises = batch.map((entry) =>
      prisma.ideaToUser.upsert(entry)
    );

    await Promise.all(upsertPromises);
    console.log(`Processed batch ${i / BATCH_SIZE + 1} for IdeaToUser`);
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
