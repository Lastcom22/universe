/* eslint-disable @typescript-eslint/no-unsafe-call */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable @typescript-eslint/no-misused-promises */
import { PrismaClient, type Prisma } from '@prisma/client';
import statusChange from '../data/santalucia/status_changes.json';
import ideas from '../data/santalucia/ideas.json';
import ideasBorradas from '../data/santalucia/ideasBorradas.json';
import ideaBorrador from '../data/santalucia/ideasBorrador.json';

const prisma = new PrismaClient();
const BATCH_SIZE = 100;

type StatusChange = {
  id: number;
  status_id: number;
  idea_id: number;
  created_at: string;
  comment: string | null;
  user_id: number | null;
};

type Idea = {
  id: number;
  user_id: number;
};

const userDelete = [
    10283, 11030, 10449,
    10681, 11009, 11702, 10782,
    11540, 11373, 11965, 14811,
    11136, 10762, 10421, 10652,
    15293, 12171, 15778, 16535,
    14862
  ]

  const userDeleted = [
    10352, 10782, 14862, 14813, 15778, 11014, 15281, 11124, 16535,
    12079, 15844, 11540, 15293, 10283, 11009, 10681, 11030, 11702,
    10762, 11136, 14811, 11965, 10449, 10652, 11373, 10421, 10349,
    11530, 11664, 11667, 15477, 15471, 15447, 15237, 15279, 16979,
    17511, 12171
  ];

async function main() {
  const createHisticLifeCycleFormat: Prisma.LifeCycleHistoricCreateManyInput[] = statusChange.filter((s)=> !userDelete.includes(s.user_id)).map((l: StatusChange) => {
    let idea = ideas.find((i: Idea) => i.id === l.idea_id);
    if (!idea) {
      idea = ideasBorradas.find((i: Idea) => i.id === l.idea_id);
    }
    if (!idea) {
      idea = ideaBorrador.find((i: Idea) => i.id === l.idea_id);
    }
    if (!idea) {
      throw new Error(`Idea with ID ${l.idea_id} not found in active, deleted, or drafted ideas`);
    }
    return {
      statusId: l.status_id.toString(),
      ideaId: l.idea_id.toString(),
      createdAt: new Date(l.created_at),
      comment: l.comment ?? null,
      userId: l.user_id ? l.user_id.toString() : userDeleted.includes(idea.user_id) ? '10220' : idea.user_id.toString(),
      id: l.id.toString(),
    };
  });

  for (let i = 0; i < createHisticLifeCycleFormat.length; i += BATCH_SIZE) {
    const batch = createHisticLifeCycleFormat.slice(i, i + BATCH_SIZE);

    await prisma.lifeCycleHistoric.createMany({
      data: batch,
      skipDuplicates: true,
    });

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
