/* eslint-disable react-hooks/exhaustive-deps */
/* eslint-disable @typescript-eslint/no-non-null-assertion */
import { useMemo } from 'react';
import { useTranslations } from 'next-intl';
import { Typography } from '@mui/material';
import { calculateAverage } from '@/hooks/useAverageIdeaRevisions';
import type { ExpertAnswer, User } from '@prisma/client';
import type { FullField } from '../Admin/ExpertArea/RevisionModal';
import NameWithInitial from '../NameWithInitial';
import { type EdgeConfig } from '@/types/edge_config';
import NameUser from '@/utils/formatUserName/nameFormat';
import { getMaxValueOfForm } from '../Admin/ExpertArea/RevisionTab';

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

  const hasAnyInvalid = useMemo(() => {
    return form.reduce((acc, item) => (item.expertField.weight === -1 ? true : acc), false);
  }, [form]);

  return (
    <>
      <div className="my-9 border-b-2 border-gray-300 p-4 shadow-md hover:shadow-lg">
        <div className="flex justify-between max-sm:flex-col">
          <div>
            <div className="flex justify-between">
              <div className="flex items-center gap-3">
                <div>
                  <NameWithInitial
                    onlyInitial
                    classSize="w-16 h-16 py-3 px-5 text-2xl text-3xl"
                    classNameForName="text-base absolute top-3 left-24 w-40 pt-1 truncate ..."
                    name={NameUser(user, settings)}
                    key={`user-${user.id}`}
                  />
                </div>
                <div>
                  <Typography className="max-w-xs whitespace-nowrap">{NameUser(user, settings)}</Typography>
                </div>
              </div>
              <div>
                <div className="rounded bg-primary px-2 py-1 text-sm text-white">
                  <p>
                    <b> {t('total_score')}</b>: {calculateAverage(1, form)} / {getMaxValueOfForm(form)}
                  </p>
                </div>
              </div>
            </div>
            <div className="my-5">
              <div className="grid w-full grid-cols-1 gap-5 p-4 sm:grid-cols-2 md:grid-cols-3">
                {hasAnyInvalid && <>{t('invalid_idea')}</>}
                {!hasAnyInvalid &&
                  form.map((answer) => {
                    return (
                      <div
                        key={`${user.id}_${answer.expertFieldId}`}
                        className="gap-5 rounded-xl border border-gray-200 p-3 shadow-md shadow-slate-100"
                      >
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
            </div>
            <p>
              <b>{t('comment')}</b> {comment}
            </p>
          </div>
        </div>
      </div>
    </>
  );
};

export default AccordionEvaluate;
