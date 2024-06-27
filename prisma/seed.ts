/* eslint-disable @typescript-eslint/no-unsafe-call */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable @typescript-eslint/no-misused-promises */
import { type Prisma, PrismaClient } from '@prisma/client';
import evaliations from './seeds/data/hackia/evaluations.json';
import evaluation_comments from './seeds/data/hackia/evaluation_comments.json';
import Answer from './seeds/data/hackia/expertAnswer.json';
import newIdComments from './seeds/data/hackia/evaluation_comments_id_map.json';

const prisma = new PrismaClient();

async function main() {
  const expertAnswerFormat: Prisma.ExpertAnswerCreateManyInput[] = Answer.map((a) => {
    const evaliationsFind = evaliations.find((e) => e.id === a.evaluation_id);
    const commentFind = evaluation_comments.find((c) => c.evaluation_id === a.evaluation_id);

    return ({
      ideaId: evaliationsFind?.idea_id.toString() ?? '',
      commentId: newIdComments.find((newC) => newC.idAntiguo === commentFind?.id)?.nuevo ?? '17',
      expertFieldId: a.question_option_id.toString(),
      formId: evaliationsFind?.evaluation_questionnaire_id === 1 ? 'clxnjcvdf0042vesskvfhc9ka' : 'clxnjcsht003ivess69vkozw7',
      userId: evaliationsFind?.user_id.toString() ?? '',
      createdAt: new Date(a.created_at),
      type: evaliationsFind?.evaluation_questionnaire_id === 1 ? 'VIABILITY' as const : 'TECH' as const
    });
  });

  // Filtrar los duplicados
  const uniqueExpertAnswers = expertAnswerFormat.filter((item, index, self) =>
    index === self.findIndex((t) => (
      t.ideaId === item.ideaId && t.userId === item.userId && t.expertFieldId === item.expertFieldId
    ))
  );

  const createExpertAnswer = await prisma.expertAnswer.createMany({
    data: uniqueExpertAnswers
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
