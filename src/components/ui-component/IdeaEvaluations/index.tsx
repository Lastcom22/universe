/* eslint-disable react-hooks/exhaustive-deps */
/* eslint-disable @typescript-eslint/no-non-null-assertion */
import { useMemo, type ReactNode } from 'react';
import useAverageIdeaRevisions from '@/hooks/useAverageIdeaRevisions';
import type { FullField, FullIdea } from '../Admin/ExpertArea/RevisionModal';
import { useTranslations } from 'next-intl';
import { Accordion, AccordionSummary, AccordionDetails, Typography } from '@mui/material';
import type { Comment, ExpertAnswer, User } from '@prisma/client';
import AccordionEvaluate from './AccordionEvaluation';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { type IconProp } from '@fortawesome/fontawesome-svg-core';
import { faChevronDown } from '@fortawesome/free-solid-svg-icons';
import { type EdgeConfig } from '@/types/edge_config';

const IdeaEvaluations = ({ idea, settings }: { idea: FullIdea; settings: EdgeConfig }) => {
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

  const t = useTranslations('IdeaEvaluations');

  return (
    <>
      <div className="my-2">
        <Accordion>
          <AccordionSummary
            expandIcon={<FontAwesomeIcon icon={faChevronDown as IconProp} />}
            aria-controls="panel1a-content"
            id="panel1a-header"
          >
            <Typography className="font-semibold">{t('title-evaluation-viability')}</Typography>
          </AccordionSummary>
          <AccordionDetails>
            <div className="flex justify-end">
              <div className="rounded bg-secondary px-4 py-2 text-sm text-white">
                {t('average_viability_revision')} <b>{!isNaN(viabilityAverage ?? NaN) ? viabilityAverage : 0}</b>
              </div>
            </div>
            {Object.keys(revisionsByUserAndForm).length <= 0 && <>{t('no-evaluations')}</>}

            {Object.keys(revisionsByUserAndForm).reduce((acc, user) => {
              const forms = revisionsByUserAndForm[user]!;
              const userInfo = forms.viability[0]?.user;
              const commentViability = forms.viability[0]?.comment?.body ?? ('' as string);

              if (!userInfo) return [...acc];
              return [
                ...acc,
                <AccordionEvaluate
                  key={`${user}_viability`}
                  settings={settings}
                  comment={commentViability}
                  user={userInfo}
                  form={forms.viability}
                />
              ];
            }, [] as ReactNode[])}
          </AccordionDetails>
        </Accordion>
      </div>

      <div className="my-2">
        <Accordion>
          <AccordionSummary
            expandIcon={<FontAwesomeIcon icon={faChevronDown as IconProp} />}
            aria-controls="panel1a-content"
            id="panel1a-header"
          >
            <Typography className="font-semibold">{t('title-evaluation-technical')}</Typography>
          </AccordionSummary>
          <AccordionDetails>
            <div className="flex justify-end">
              <div className="rounded bg-secondary px-4 py-2 text-sm text-white">
                {t('average_tech_revision')} <b>{!isNaN(techAverage ?? NaN) ? techAverage : 0}</b>
              </div>
            </div>

            {Object.keys(revisionsByUserAndForm).length <= 0 && <>{t('no-evaluations')}</>}

            {Object.keys(revisionsByUserAndForm).reduce((acc, user) => {
              const forms = revisionsByUserAndForm[user]!;
              const userInfo = forms.tech[0]?.user;
              const commentTechy = forms.tech[0]?.comment?.body ?? ('' as string);

              if (!userInfo) return [...acc];
              return [
                ...acc,
                <AccordionEvaluate key={`${user}_tech`} settings={settings} comment={commentTechy} user={userInfo} form={forms.tech} />
              ];
            }, [] as ReactNode[])}
          </AccordionDetails>
        </Accordion>
      </div>
    </>
  );
};

export default IdeaEvaluations;
