/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable @typescript-eslint/no-unsafe-return */
/* eslint-disable @typescript-eslint/no-non-null-assertion */
import {type ideaQualityOfIdeas } from '@/components/profile/Analytics/qualityOfIdeas/ViewQualityOfIdeas';
import type { FormQuestion, FullField, FullIdea } from '@/components/ui-component/Admin/ExpertArea/RevisionModal';
import useAverageIdeaRevisions from '@/hooks/useAverageIdeaRevisions';
import type { Comment, ExpertAnswer, ExpertFormField, User } from '@prisma/client';

const getMaxValueOfForm = (
  formAnswers: (ExpertAnswer & {
    expertField: ExpertFormField & {
      questions: FormQuestion;
    };
  })[]
) => {
  if (formAnswers.length < 1) return 0;
  return formAnswers[0]!.expertField.questions.form.questions.reduce((max, w) => {
    return max + w.fields.sort((a, b) => b.weight - a.weight)[0]!.weight * w.weight;
  }, 0);
};

export const FormatEvaluationsTech = (idea: FullIdea | ideaQualityOfIdeas, viabilidad?: boolean) => {
  const calcAverage = useAverageIdeaRevisions();

  const { techAverage, viabilityAverage, revisions } = calcAverage(idea);

  const revisionsByUserAndForm = Object.keys(revisions).reduce(
    (acc, user) => {
      return {
        ...acc,
        [user]: {
          viability: revisions[user]!.filter((answer) => answer.type === 'VIABILITY'),
          tech: revisions[user]!.filter((answer) => answer.type === 'TECH')
        }
      };
    },
    {} as {
      [key: string]: {
        viability: (ExpertAnswer & {
          expertField: FullField;
          user: User;
          comment: Comment;
        })[];
        tech: (ExpertAnswer & {
          expertField: FullField;
          user: User;
          comment: Comment;
        })[];
      };
    }
  );

  const FormatFromUser = Object.keys(revisionsByUserAndForm).reduce((acc: any, user) => {
    const forms = revisionsByUserAndForm[user]!;
    const userInfo = forms.tech[0]?.user;

    const maxValue = getMaxValueOfForm(forms.tech);

    if (!userInfo) return [];
    return [...acc, maxValue];
  }, []);

  const FormatFromUserViabilityAverage = Object.keys(revisionsByUserAndForm).reduce((acc: any, user) => {
    const forms = revisionsByUserAndForm[user]!;
    const userInfo = forms.viability[0]?.user;

    if (!userInfo) return [];
    return [...acc, forms.viability];
  }, []);


  if (viabilidad){
    return { viabilityAverage, FormatFromUserViabilityAverage };
  }else {
    return { techAverage, FormatFromUser };
  }
};
