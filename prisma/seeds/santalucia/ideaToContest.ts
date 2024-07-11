/* eslint-disable @typescript-eslint/no-unsafe-call */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable @typescript-eslint/no-misused-promises */
import { type Prisma, PrismaClient } from '@prisma/client';
import idea_contest from '../data/santalucia/ideas_contest.json';

const prisma = new PrismaClient();

async function main() {
  const createContestIdea: Prisma.IdeaToContestCreateManyInput[] = idea_contest.map((i) => ({
    contestId: i.concurso_id.toString(),
    ideaId: i.id.toString(),
    isWinner: false
  }));

  const createIdeaToContest = await prisma.ideaToContest.createMany({
    data: createContestIdea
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
