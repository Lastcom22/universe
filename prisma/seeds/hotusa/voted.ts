/* eslint-disable @typescript-eslint/no-unsafe-call */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable @typescript-eslint/no-misused-promises */
import { type Prisma, PrismaClient } from '@prisma/client';
import voted from '../data/hotusa/votes.json';

const prisma = new PrismaClient();

async function main() {
  const createVotedFormat: Prisma.HistoricVotedCreateManyInput[] = voted
    .filter((voted) => voted.voteable_type === 'Idea' && voted.voteable_id)
    .map((v) => ({
      ideaId: v.voteable_id.toString(),
      userId: v.user_id.toString(),
      id: v.id.toString(),
      createdAt: new Date(v.created_at)
    }));

  const createHistricVoted = await prisma.historicVoted.createMany({
    data: createVotedFormat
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
