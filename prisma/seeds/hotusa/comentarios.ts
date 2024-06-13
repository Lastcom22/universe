/* eslint-disable @typescript-eslint/no-unsafe-call */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable @typescript-eslint/no-misused-promises */
import { type Prisma, PrismaClient } from '@prisma/client';
import comments from '../data/hotusa/comments.json';

const prisma = new PrismaClient();

async function main() {
  const createCommentsFormat: Prisma.CommentCreateManyInput[] = comments
    .filter((com) => com.commentable_type === 'Idea' && com.commentable_id)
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
