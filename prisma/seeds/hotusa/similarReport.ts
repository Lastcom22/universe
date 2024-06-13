/* eslint-disable @typescript-eslint/no-unsafe-call */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable @typescript-eslint/no-misused-promises */
import { type Prisma, PrismaClient } from '@prisma/client';
import reports from '../data/hotusa/similar_report.json';

const prisma = new PrismaClient();

async function main() {
  const reportFormat: Prisma.managedSimilarIdeasCreateManyInput[] = reports.filter((repot)=> repot.reporter_id).map((r) => ({
    ideaId: r.reported_idea_id.toString(),
    mainIdeaId: r.main_idea_id.toString(),
    userId: r.reporter_id?.toString() ?? ''

   
  }));

  const createReports = await prisma.managedSimilarIdeas.createMany({
    data: reportFormat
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
