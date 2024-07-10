/* eslint-disable @typescript-eslint/no-unsafe-call */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable @typescript-eslint/no-misused-promises */

// clwtejmdu0000vezwc6pxywxh lang ID

import { type Prisma, PrismaClient } from '@prisma/client';
import ideas from '../data/santalucia/ideas.json';

const prisma = new PrismaClient();

const createIdeaFormat: Prisma.IdeaCreateManyInput[] = ideas.map((i) => ({
    id: i.id.toString(),
    createdAt: new Date(i.created_at),
    updatedAt: new Date(i.updated_at),
    createdById: i.user_id.toString(),
    categoryId: i.category_id.toString(),
    title: i.title,
    description: i.body,
    languageId: 'cly4vl2sy0000ve6szl19885h',
    statusId: i.status_id.toString(),
    updatedById: i.user_id.toString(),
    totalVotes: i.votes_count,
    totalComments: i.comments_count,
    totalViews: i.views_count,
    tagId: i.idea_label_id ? i.idea_label_id?.toString() : null,
    reportDuplicate: false,
    featured: i.featured,
    roomId: i.room_id ? i.room_id.toString() : null,
    ROI: i.revenue_assigned ? i.revenue_cents.toString() : null,
    state: i.draft ? 'DRAFT' as const : i.deleted_at ? 'DELETED' : 'PUBLISHED',
    active: i.draft || i.deleted_at  ? false : true,
    type: 'IDEA'
  }));

async function main() {


  const createIdea = await prisma.idea.createMany({
    data: createIdeaFormat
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
