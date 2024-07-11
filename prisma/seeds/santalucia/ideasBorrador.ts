/* eslint-disable @typescript-eslint/no-unsafe-call */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable @typescript-eslint/no-misused-promises */

// clwtejmdu0000vezwc6pxywxh lang ID

import { type Prisma, PrismaClient } from '@prisma/client';
import ideas from '../data/santalucia/ideasBorrador.json';

const prisma = new PrismaClient();

const userDeleted =[ 11540, 15293, 15778, 16535 ];

const createIdeaFormat: Prisma.IdeaCreateManyInput[] = ideas.map((i) => ({
    id: i.id.toString(),
    createdAt: new Date(i.created_at),
    updatedAt: new Date(i.updated_at),
    createdById: userDeleted.includes(i.user_id) ? '10220' : i.user_id.toString(),
    categoryId: i.category_id?.toString() ?? '198',
    title: i.title ?? '',
    description: i.body ?? '',
    languageId: 'cly4vl2sy0000ve6szl19885h',
    statusId: '71',
    updatedById: userDeleted.includes(i.user_id) ? '10220' : i.user_id.toString(),
    totalVotes: i.votes_count,
    totalComments: i.comments_count,
    totalViews: i.views_count,
    tagId: null,
    reportDuplicate: false,
    featured: i.featured,
    ROI: i.revenue_assigned ? i.revenue_cents.toString() : null,
    state: 'DRAFT' as const,
    active: false,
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
