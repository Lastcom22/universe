/* eslint-disable @typescript-eslint/no-unsafe-call */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable @typescript-eslint/no-misused-promises */
import { type Prisma, PrismaClient } from '@prisma/client';
import evaliations from '../data/hackia/evaluations.json';
import evaluation_comments from '../data/hackia/evaluation_comments.json';
import Answer from '../data/hackia/expertAnswer.json';
import newIdComments from '../data/hackia/evaluation_comments_id_map.json';


const prisma = new PrismaClient();

async function main() {

  const expertAnswerFormat: Prisma.ExpertAnswerCreateManyInput[] = Answer.map((a) => {
    const evaliationsFind = evaliations.find((e) => e.id === a.evaluation_id);
    const commentFind = evaluation_comments.find((c)=> c.evaluation_id === a.evaluation_id);

    return ({
        ideaId: evaliationsFind?.idea_id.toString() ?? '',
        commentId: newIdComments.find((newC)=> newC.idAntiguo === commentFind?.id)?.nuevo ?? '',
        expertFieldId: a.question_option_id.toString(),
        formId: evaliationsFind?.evaluation_questionnaire_id === 1 ? 'clxnjcvdf0042vesskvfhc9ka' : 'clxnjcsht003ivess69vkozw7',
        userId: evaliationsFind?.user_id.toString() ?? '',
        createdAt: new Date(a.created_at),
        type: evaliationsFind?.evaluation_questionnaire_id === 1 ? 'VIABILITY' as const : 'TECH' as const
    });
  });

  const createExpertAnswer = await prisma.expertAnswer.createMany({
    data: expertAnswerFormat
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
