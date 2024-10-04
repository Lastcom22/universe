/* eslint-disable react-hooks/exhaustive-deps */
/* eslint-disable @typescript-eslint/no-non-null-assertion */
import { useMemo } from 'react';
import { useTranslations } from 'next-intl';
import Alert from '@mui/material/Alert';
import type { Comment, ExpertAnswer, ExpertFormField, User } from '@prisma/client';
import { type FormQuestion, type FullField, type FullIdea } from './RevisionModal';
import SchoolIcon from '@mui/icons-material/School';
import { Typography } from '@mui/material';
import Link from 'next/link';
import useAverageIdeaRevisions, { calculateAverage } from '@/hooks/useAverageIdeaRevisions';
import { FormatRelativeDate } from '@/utils/dates/newDateFormat';
import useUserLanguage from '@/hooks/useUserLanguage';
import NameUser from '@/utils/formatUserName/nameFormat';
import { type EdgeConfig } from '@/types/edge_config';

const EvaluationEntry = ({
  user,
  comment,
  form,
  setting,
  createdAt,
  type
}: {
  user: User;
  type: 'tech_revision' | 'viability_revision';
  createdAt: Date | undefined;
  setting: EdgeConfig;
  comment?: string;
  form: (ExpertAnswer & {
    expertField: FullField;
    user: User;
  })[];
}) => {
  const t = useTranslations('AdminExpertArea');
  const hasAnyInvalid = useMemo(() => {
    return form.reduce((acc, item) => (item.expertField.weight === -1 ? true : acc), false);
  }, [form]);

  const langUser = useUserLanguage();

  return (
    <div className="my-5 rounded-xl border border-gray-300 p-3 shadow-xl">
      <div className="flex justify-between">
        <Link className="align-bottom leading-8 text-blue-500" href={`/users/${user.id}/view`}>
          <SchoolIcon /> <span className="ml-2 align-middle leading-10">{NameUser(user, setting)}</span>
        </Link>
        {createdAt && (
          <div className="ml-auto rounded bg-gray-100 p-2 text-xs text-black">
            {FormatRelativeDate(createdAt as unknown as string, langUser[1] === 'EN')}
          </div>
        )}
      </div>
      <p>
        <b> {t('total_score')}</b>: {calculateAverage(1, form)} / {getMaxValueOfForm(form)}
      </p>
      <p>
        <b> Tipo</b>: {t(type)}
      </p>
      <b className="my-2">{t('answers')}:</b>
      <div className="grid w-full grid-cols-1 gap-2 p-4 sm:grid-cols-2 md:grid-cols-3">
        {hasAnyInvalid && <>{t('invalid_idea')}</>}
        {!hasAnyInvalid &&
          form.map((answer) => {
            return (
              <div key={`${user.id}_${answer.expertFieldId}`} className="border border-gray-100 p-3">
                <span className="mr-2">
                  <b className="text-sm font-bold text-gray-700">{answer.expertField.questions.name}:</b>
                </span>
                <Typography variant="body2" className="text-gray-500">
                  {answer.expertField.name}
                </Typography>
              </div>
            );
          })}
      </div>
      <p className="my-2">
        <b>{t('comment')}</b> {comment}
      </p>
    </div>
  );
};

export const getMaxValueOfForm = (
  formAnswers: (ExpertAnswer & {
    expertField: ExpertFormField & {
      questions: FormQuestion;
    };
  })[]
) => {
  if (formAnswers.length < 1) return 0;

  const maxWeightPerQuestion = 100; // Peso máximo por pregunta (alta)
  const numberOfQuestions = formAnswers[0]!.expertField.questions.form.questions.length;
  const totalMaxWeight = maxWeightPerQuestion * numberOfQuestions;

  // Escalamos el total máximo posible a 100
  return totalMaxWeight > 0 ? 100 : 0;
};

const RevisionTab = ({ idea, setting }: { idea: FullIdea; setting: EdgeConfig }) => {
  const t = useTranslations('AdminExpertArea');
  const calcAverage = useAverageIdeaRevisions();

  const { techAverage, viabilityAverage, revisions } = useMemo(() => calcAverage(idea), [idea]);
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
  }, [revisions]);

  const invalidTech = useMemo(() => {
    return idea.revisions
      .filter((answer) => answer.type === 'TECH')
      .reduce(
        (acc, item) => [...acc, ...(item.expertField.weight === -1 ? [item] : [])],
        [] as (ExpertAnswer & {
          expertField: FullField;
          user: User;
          comment?: Comment | null;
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
          comment?: Comment | null;
        })[]
      );
  }, [idea]);

  const totalInvalid = useMemo(() => {
    return Object.keys([...invalidTech, ...invalidViability].reduce((acc, item) => ({ ...acc, [item.userId]: item.userId }), {})).length;
  }, [invalidTech, invalidViability]);

  return (
    <>
      <h1>{t('all_revisions')}</h1>
      <div className="my-3">
        <Alert variant="filled" className="item-center my-2 flex justify-center" severity="info">
          {t('average_viability_revision')}: <b>{!isNaN(viabilityAverage ?? NaN) ? viabilityAverage : 0}</b>
        </Alert>
        <Alert variant="filled" severity="info" className="item-center flex justify-center">
          {t('average_tech_revision')}: <b>{!isNaN(techAverage ?? NaN) ? techAverage : 0}</b>
        </Alert>
      </div>
      <p>
        {totalInvalid} {totalInvalid > 1 ? t('experts_have_review_invalid') : t('expert_has_review_invalid')}
      </p>
      <div>
        {Object.keys(revisionsByUserAndForm).reduce((acc, user) => {
          const forms = revisionsByUserAndForm[user]!;
          const userInfo = forms.tech[0]?.user || forms.viability[0]?.user;
          const commentViability = forms.viability[0]?.comment?.body ?? ('' as string);
          const commentTech = forms.tech[0]?.comment?.body ?? ('' as string);
          const createdAt = forms.tech[0]?.createdAt || forms.viability[0]?.createdAt;

          if (!userInfo) return acc;

          if (forms.tech.length > 0) {
            acc.push(
              <EvaluationEntry
                key={`${user}_tech`}
                createdAt={createdAt}
                type="tech_revision"
                setting={setting}
                comment={commentTech}
                user={userInfo}
                form={forms.tech}
              />
            );
          }

          if (forms.viability) {
            acc.push(
              <EvaluationEntry
                key={`${user}_viability`}
                createdAt={createdAt}
                type="viability_revision"
                setting={setting}
                comment={commentViability}
                user={userInfo}
                form={forms.viability}
              />
            );
          }

          return acc;
        }, [] as React.ReactNode[])}
      </div>
    </>
  );
};

export default RevisionTab;
