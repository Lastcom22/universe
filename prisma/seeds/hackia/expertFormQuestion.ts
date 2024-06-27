/* eslint-disable @typescript-eslint/no-unsafe-call */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable @typescript-eslint/no-misused-promises */
import { type Prisma, PrismaClient } from '@prisma/client';
import questions from '../data/hackia/questions.json';

const prisma = new PrismaClient();

async function main() {
  const questionsFormat: Prisma.ExpertFormQuestionCreateManyInput[] = questions.map((q) => ({
    formId: q.evaluation_questionnaire_id === 1 ? 'clxnjcvdf0042vesskvfhc9ka' : 'clxnjcsht003ivess69vkozw7',
    name:q.name,
    id: q.id.toString(),
    weight: q.weight
  }));

  const createQuestions = await prisma.expertFormQuestion.createMany({
    data: questionsFormat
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
