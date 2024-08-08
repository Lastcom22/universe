/* eslint-disable react-hooks/exhaustive-deps */
/* eslint-disable @typescript-eslint/no-non-null-assertion */
import {type ideaQualityOfIdeas } from '@/components/profile/Analytics/qualityOfIdeas/ViewQualityOfIdeas';
import type { FormQuestion, FullIdea } from '@/components/ui-component/Admin/ExpertArea/RevisionModal';
import type { Comment, ExpertAnswer, ExpertFormField, User } from '@prisma/client';

const getPercentage = (weight: number, total: number) => {
  return (weight / total) * 100;
};

export const calculateAverage = (
  totalUsers: number,
  formAnswers: (ExpertAnswer & {
    expertField: ExpertFormField & {
      questions: FormQuestion;
    };
  })[]
) => {
  const totalWeight = formAnswers.reduce((acc, item) => acc + item.expertField.questions.weight, 0);

  const totalEvaluation = formAnswers.reduce((acc, item) => {
    const questionWeightPercentage = getPercentage(item.expertField.questions.weight, totalWeight);
    const weightedScore = (item.expertField.weight / 100) * questionWeightPercentage;
    return acc + weightedScore;
  }, 0);

  return Math.round(totalEvaluation / totalUsers);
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
