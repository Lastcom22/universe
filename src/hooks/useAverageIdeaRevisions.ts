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
  return (
    formAnswers.reduce((acc, item) => {
      const swv = item.expertField.weight * item.expertField.questions.weight;
      return acc + swv;
    }, 0) / totalUsers
  );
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
          comment: Comment;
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
