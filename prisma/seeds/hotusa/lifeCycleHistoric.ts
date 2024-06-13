/* eslint-disable @typescript-eslint/no-unsafe-call */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable @typescript-eslint/no-misused-promises */
import { PrismaClient, type Prisma } from '@prisma/client';
import statusChange from '../data/hotusa/status_Change.json';
import ideas from '../data/hotusa/ideas.json';
import ideasBorradas from '../data/hotusa/ideas_deleted.json';
import ideaBorrador from '../data/hotusa/idea_drafted.json';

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

async function main() {
  const createHisticLifeCycleFormat: Prisma.LifeCycleHistoricCreateManyInput[] = statusChange.map((l: StatusChange) => {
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
      userId: l.user_id ? l.user_id.toString() : idea.user_id.toString(),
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
