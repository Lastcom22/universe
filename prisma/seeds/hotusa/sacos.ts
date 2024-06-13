/* eslint-disable @typescript-eslint/no-unsafe-call */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable @typescript-eslint/no-misused-promises */
import { type Prisma, PrismaClient } from '@prisma/client';
import sacos from '../data/hotusa/sacos.json';

const prisma = new PrismaClient();

async function main() {
  const createSacosFormat: Prisma.BagCreateManyInput[] = sacos.map((s) => ({
    id: s.id.toString(),
    createdAt: new Date(s.created_at),
    updatedAt: new Date(s.updated_at),
    active: true,
    blockComments: s.block_commenting,
    blockEdit: s.block_editing,
    blockVotes: s.block_voting,
    hideIdeasInSearchSimilar: s.hide_in_similarity_search,
    ideavisible: !s.hidden
  }));

  const createBags = await prisma.bag.createMany({
    data: createSacosFormat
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
