/* eslint-disable @typescript-eslint/no-unsafe-call */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable @typescript-eslint/no-misused-promises */

// clwtejmdu0000vezwc6pxywxh lang ID

import { type Prisma, PrismaClient } from '@prisma/client';
import contests from '../data/santalucia/contest.json';

const prisma = new PrismaClient();

const createContestFormat: Prisma.ContestCreateManyInput[] = contests.map((c) => ({
    id: c.id.toString(),
    visibility: c.public ? 'PUBLIC' : 'PRIVATE',
    startDate: new Date(c.starts_at), 
    voteDate: c.voting_starts_at ? new Date(c.voting_starts_at) : null,
    deliberationDate: c.deliberation_starts_at ? new Date(c.deliberation_starts_at) : null,
    endDate: new Date(c.ends_at),
    roomId: c.room_id ? c.room_id.toString() : null,
    active: c.deleted_at ? false : true,
    privateIdeation: c.private_ideas
  }));

async function main() {


  const createContest = await prisma.contest.createMany({
    data: createContestFormat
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
