/* eslint-disable react-hooks/exhaustive-deps */
/* eslint-disable @typescript-eslint/no-non-null-assertion */
import { type ReactNode, useMemo } from 'react';
import { useTranslations } from 'next-intl';
import type { ExpertAnswer, ExpertFormField, User } from '@prisma/client';
import { type FormQuestion, type FullField, type FullIdea } from './RevisionModal';
import SchoolIcon from '@mui/icons-material/School';
import Link from 'next/link';
import useAverageIdeaRevisions, { calculateAverage } from '@/hooks/useAverageIdeaRevisions';

const EvaluationEntry = ({
  user,
  form
}: {
  user: User;
  form: (ExpertAnswer & {
    expertField: FullField;
    user: User;
  })[];
}) => {
  const t = useTranslations('AdminExpertArea');
  const hasAnyInvalid = useMemo(() => {
    return form.reduce((acc, item) => (item.expertField.weight === -1 ? true : acc), false);
  }, [form]);
  return (
    <div className="my-5">
      <Link className="align-bottom leading-8 text-blue-500" href={`/users/${user.id}/view`}>
        <SchoolIcon /> <span className="ml-2 align-middle leading-10">{user.name}</span>
      </Link>
      <p>
        {t('total_score')}: {calculateAverage(1, form)} / {getMaxValueOfForm(form)}
      </p>
      <p>{t('answers')}</p>
      <div className="flex gap-4">
        {hasAnyInvalid && <>{t('invalid_idea')}</>}
        {!hasAnyInvalid &&
          form.map((answer) => {
            return (
              <div key={`${user.id}_${answer.expertFieldId}`}>
                <span className="mr-2 font-bold">{answer.expertField.questions.name}:</span>
                {answer.expertField.name}
              </div>
            );
          })}
      </div>
    </div>
  );
};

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

const RevisionTab = ({ idea }: { idea: FullIdea }) => {
  const t = useTranslations('AdminExpertArea');
  const calcAverage = useAverageIdeaRevisions();


  const { techAverage, viabilityAverage, revisions } = useMemo(() => calcAverage(idea), [idea])
  const revisionsByUserAndForm = useMemo(() => {
    return Object.keys(revisions).reduce(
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
          })[];
          tech: (ExpertAnswer & {
            expertField: FullField;
            user: User;
          })[];
        };
      }
    );
  }, [revisions]);

  const invalidTech = useMemo(() => {
    return idea.revisions
      .filter((answer) => answer.type === 'TECH')
      .reduce(
        (acc, item) => [...acc, ...(item.expertField.weight === -1 ? [item] : [])],
        [] as (ExpertAnswer & {
          expertField: FullField;
          user: User;
        })[]
      );
  }, [idea]);
  const invalidViability = useMemo(() => {
    return idea.revisions
      .filter((answer) => answer.type === 'VIABILITY')
      .reduce(
        (acc, item) => [...acc, ...(item.expertField.weight === -1 ? [item] : [])],
        [] as (ExpertAnswer & {
          expertField: FullField;
          user: User;
        })[]
      );
  }, [idea]);

  const totalInvalid = useMemo(() => {
    return Object.keys([...invalidTech, ...invalidViability].reduce((acc, item) => ({ ...acc, [item.userId]: item.userId }), {})).length;
  }, [invalidTech, invalidViability]);

  return (
    <>
      <h1>{t('all_revisions')}</h1>
      <p>
        {totalInvalid} {totalInvalid > 1 ? t('experts_have_review_invalid') : t('expert_has_review_invalid')}
      </p>
      <p>
        {t('average_viability_revision')}: {!isNaN(viabilityAverage) ? viabilityAverage : 0}
      </p>
      <p>
        {t('average_tech_revision')}: {!isNaN(techAverage) ? techAverage : 0}
      </p>
      <div>
        {Object.keys(revisionsByUserAndForm).reduce((acc, user) => {
          const forms = revisionsByUserAndForm[user]!;
          const userInfo = forms.tech[0]!.user;
          return [
            ...acc,
            <EvaluationEntry key={`${user}_tech`} user={userInfo} form={forms.tech} />,
            <EvaluationEntry key={`${user}_viability`} user={userInfo} form={forms.viability} />
          ];
        }, [] as ReactNode[])}
      </div>
    </>
  );
};

export default RevisionTab;
