/* eslint-disable @typescript-eslint/no-unsafe-call */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable @typescript-eslint/no-misused-promises */
import { type Prisma, PrismaClient } from '@prisma/client';
import comments from '../data/santalucia/commnts.json';

const prisma = new PrismaClient();
const BATCH_SIZE = 100; // Tamaño del lote, ajusta según tus necesidades

const userDeleted = [
    10349, 10352, 10418,
    10762, 11667, 12079,
    11766, 15126, 11664,
    15217, 14862, 15778,
    16340, 10782, 11124
  ]


async function main() {
  const createCommentsFormat: Prisma.CommentCreateManyInput[] = comments
    .filter((com) => com.commentable_type === 'Idea' && com.commentable_id && !userDeleted.includes(com.user_id))
    .map((c) => ({
     body: c.comment,
     ideaId: c.commentable_id.toString(),
     userId: c.user_id.toString(),
     isContribution: false,
     accepted: false,
     id: c.id.toString(),
     createdAt: new Date(c.created_at),
     type: 'IDEA',
     active: c.deleted_at ? false : true
    }));

  const createComments = await prisma.comment.createMany({
    data: createCommentsFormat
  });


  const upsertEntries = comments.filter((c)=> c.commentable_type === 'Idea' && c.commentable_id && !userDeleted.includes(c.user_id)).map((i) => ({
    where: {
      userId_ideaId: {
        userId: i.user_id.toString(),
        ideaId: i.commentable_id.toString(),
      },
    },
    update: {
        comment: true,
    },
    create: {
      userId: i.user_id.toString(),
      ideaId: i.commentable_id.toString(),
      hasView: true,
      comment: true,
      hasLiked: false,
      hasVoted: false,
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
