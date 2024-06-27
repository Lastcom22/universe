/* eslint-disable @typescript-eslint/no-unsafe-call */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable @typescript-eslint/no-misused-promises */
import { type Prisma, PrismaClient } from '@prisma/client';
import  question_options from '../data/hackia/question_options.json';

const prisma = new PrismaClient();

async function main() {
  const expertFormFieldFormat: Prisma.ExpertFormFieldCreateManyInput[] = question_options.map((o) => ({
    name: o.label,
    id: o.id.toString(),
    questionId: o.question_id.toString(),
    weight: o.value
  }));

  const createexpertFormField = await prisma.expertFormField.createMany({
    data: expertFormFieldFormat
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
