/* eslint-disable react-hooks/exhaustive-deps */
/* eslint-disable @typescript-eslint/no-non-null-assertion */
import { useMemo } from 'react';
import { useTranslations } from 'next-intl';
import { Typography } from '@mui/material';
import { calculateAverage } from '@/hooks/useAverageIdeaRevisions';
import type { ExpertAnswer, ExpertFormField, User } from '@prisma/client';
import type { FormQuestion, FullField } from '../Admin/ExpertArea/RevisionModal';
import NameWithInitial from '../NameWithInitial';
import { type EdgeConfig } from '@/types/edge_config';
import NameUser from '@/utils/formatUserName/nameFormat';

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

const AccordionEvaluate = ({
  user,
  comment,
  form,
  settings
}: {
  user: User;
  comment?: string;
  form: (ExpertAnswer & {
    expertField: FullField;
    user: User;
  })[];
  settings: EdgeConfig;
}) => {
  const t = useTranslations('IdeaEvaluations');
  //setings
  const show_complete_name = settings?.login.show_complete_name_instead_of_login === 'true';


  const hasAnyInvalid = useMemo(() => {
    return form.reduce((acc, item) => (item.expertField.weight === -1 ? true : acc), false);
  }, [form]);



  return (
    <>
      <div className="my-9 border-b-2 border-gray-300 p-4 shadow-md hover:shadow-lg">
        <div className="flex justify-between max-sm:flex-col">
          <div>
            <div className="flex items-center gap-3">
              <div>
                <NameWithInitial
                  onlyInitial
                  classSize="w-16 h-16 py-3 px-5 text-2xl text-3xl"
                  classNameForName="text-base absolute top-3 left-24 w-40 pt-1 truncate ..."
                  name={NameUser(user, show_complete_name)}
                  key={`user-${user.id}`}
                />
              </div>
              <div>
                <Typography className="max-w-xs whitespace-nowrap">{NameUser(user, show_complete_name)}</Typography>
              </div>
            </div>
            <div className="my-5">
              <div className="flex sm:gap-24 max-sm:flex-col">
                {hasAnyInvalid && <>{t('invalid_idea')}</>}
                {!hasAnyInvalid &&
                  form.map((answer) => {
                    return (
                      <div key={`${user.id}_${answer.expertFieldId}`}>
                        <span className="mr-2">
                          <b>{answer.expertField.questions.name}:</b>
                        </span>
                        {answer.expertField.name}
                      </div>
                    );
                  })}
              </div>
            </div>
            <p>
              <b>{t('comment')}</b> {comment}
            </p>
          </div>

          <div>
            <div className="rounded bg-primary px-2 py-1 text-sm text-white">
              <p>
                <b> {t('total_score')}</b>: {calculateAverage(1, form)} / {getMaxValueOfForm(form)}
              </p>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default AccordionEvaluate;
