/* eslint-disable @typescript-eslint/no-unsafe-call */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable @typescript-eslint/no-misused-promises */
import { type Prisma, PrismaClient } from '@prisma/client';
import voted from '../data/santalucia/voted.json';
import missing_user_ids from '../data/santalucia/missing_user_ids.json'

const prisma = new PrismaClient();
const BATCH_SIZE = 100; // Tamaño del lote, ajusta según tus necesidades


async function main() {
  const createVotedFormat: Prisma.HistoricVotedCreateManyInput[] = voted
    .filter((voted) => voted.voteable_type === 'Idea' && voted.voteable_id && !missing_user_ids.includes(voted.user_id))
    .map((v) => ({
      ideaId: v.voteable_id.toString(),
      userId: v.user_id.toString(),
      id: v.id.toString(),
      createdAt: new Date(v.created_at)
    }));

  const createHistricVoted = await prisma.historicVoted.createMany({
    data: createVotedFormat
  });


  const upsertEntries = voted.filter((c)=> c.voteable_type === 'Idea' && c.voteable_id && !missing_user_ids.includes(c.user_id)).map((i) => ({
    where: {
      userId_ideaId: {
        userId: i.user_id.toString(),
        ideaId: i.voteable_id.toString(),
      },
    },
    update: {
        hasVoted: true,
    },
    create: {
      userId: i.user_id.toString(),
      ideaId: i.voteable_id.toString(),
      hasView: true,
      comment: false,
      hasLiked: false,
      hasVoted: true,
    },
  }));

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
