/* eslint-disable react-hooks/exhaustive-deps */
/* eslint-disable @typescript-eslint/no-non-null-assertion */
import {type ideaQualityOfIdeas } from '@/components/profile/Analytics/qualityOfIdeas/ViewQualityOfIdeas';
import type { FormQuestion, FullIdea } from '@/components/ui-component/Admin/ExpertArea/RevisionModal';
import type { Comment, ExpertAnswer, ExpertFormField, User } from '@prisma/client';

export const calculateAverage = (
  totalUsers: number,
  formAnswers: (ExpertAnswer & {
    expertField: ExpertFormField & {
      questions: FormQuestion;
    };
  })[]
) => {
  if (totalUsers === 0 || !formAnswers[0]?.expertField) return undefined;

  const totalScore = formAnswers.reduce((acc, item) => {
    return acc + item.expertField.weight; // Peso de la respuesta seleccionada (alta, media, baja)
  }, 0);

  // Obtener el valor máximo del formulario sin escalar
  const maxWeightPerQuestion = 100;
  const numberOfQuestions = formAnswers[0]!.expertField.questions.form.questions.length;
  const totalMaxWeight = maxWeightPerQuestion * numberOfQuestions;

   // Normalizar el puntaje total a 100
   const normalizedScore = totalMaxWeight > 0 ? (totalScore / totalMaxWeight) * 100 : 0;

   // Redondear utilizando redondeo personalizado
   const score = normalizedScore / totalUsers;
   return (score % 1 === 0.5) ? Math.floor(score) : Math.round(score);
};
const useAverageIdeaRevisions = () => {
  return (idea: FullIdea | ideaQualityOfIdeas) => {
    const revisions = idea.revisions.reduce(
      (acc, item) => ({ ...acc, [item.userId]: [...(acc.hasOwnProperty(item.userId) ? acc[item.userId]! : []), item] }),
      {} as {
        [key: string]: (ExpertAnswer & {
          expertField: ExpertFormField & {
            questions: FormQuestion;
          };
          user: User;
          comment?: Comment | null;
        })[];
      }
    );
    const viabilityRevisions = idea.revisions.reduce((acc, item) => {
      if (item.type !== 'VIABILITY') return acc;
      return [...acc, item];
    }, [] as (ExpertAnswer & { expertField: ExpertFormField & { questions: FormQuestion } })[]);

    const totalViabilityRevisions = Object.keys(
      viabilityRevisions.reduce((acc, item) => ({ ...acc, [item.userId]: item.userId }), {} as { [key: string]: string })
    ).length;

    const viabilityAverage = calculateAverage(totalViabilityRevisions, viabilityRevisions);

    const techRevisions = idea.revisions.reduce((acc, item) => {
      if (item.type !== 'TECH') return acc;
      return [...acc, item];
    }, [] as (ExpertAnswer & { expertField: ExpertFormField & { questions: FormQuestion } })[]);

    const totalTechRevisions = Object.keys(
      techRevisions.reduce((acc, item) => ({ ...acc, [item.userId]: item.userId }), {} as { [key: string]: string })
    ).length;

    const techAverage = calculateAverage(totalTechRevisions, techRevisions);

    return { viabilityAverage, techAverage, viabilityRevisions, techRevisions, revisions };
  };
};

export default useAverageIdeaRevisions;
