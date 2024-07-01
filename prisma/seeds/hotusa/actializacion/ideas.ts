/* eslint-disable @typescript-eslint/no-unsafe-call */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable @typescript-eslint/no-misused-promises */
import { type Prisma, PrismaClient } from '@prisma/client';
import ideas from '../../data/hotusa/actualizacion/ideas.json';

const prisma = new PrismaClient();

async function main() {
  const updateIdeas = ideas.map((i) => ({
    where: { id: i.id.toString() },
    data: {
      totalVotes: i.votes_count,
      totalComments: i.comments_count,
      totalViews: i.views_count,
    },
  }));

  for (const update of updateIdeas) {
    await prisma.idea.updateMany({
      where: update.where,
      data: update.data,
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
