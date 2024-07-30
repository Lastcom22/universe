/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable @typescript-eslint/no-unsafe-return */
/* eslint-disable @typescript-eslint/no-non-null-assertion */
import { type ideaQualityOfIdeas } from '@/components/profile/Analytics/qualityOfIdeas/ViewQualityOfIdeas';
import type { FullField, FullIdea } from '@/components/ui-component/Admin/ExpertArea/RevisionModal';
import { getMaxValueOfForm } from '@/components/ui-component/Admin/ExpertArea/RevisionTab';
import useAverageIdeaRevisions from '@/hooks/useAverageIdeaRevisions';
import type { Comment, ExpertAnswer, User } from '@prisma/client';

export const FormatEvaluationsTech = (idea: FullIdea | ideaQualityOfIdeas) => {
  const calcAverage = useAverageIdeaRevisions();

  const { techAverage, revisions } = calcAverage(idea);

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
          comment?: Comment | null;
        })[];
        tech: (ExpertAnswer & {
          expertField: FullField;
          user: User;
          comment?: Comment | null;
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
  }, []) as number[];

  return { techAverage, FormatFromUser };
};
