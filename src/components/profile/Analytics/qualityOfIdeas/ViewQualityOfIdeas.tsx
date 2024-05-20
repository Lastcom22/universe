/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable @typescript-eslint/ban-ts-comment */
import { Chart as ChartJS, registerables } from 'chart.js';
import { Doughnut } from 'react-chartjs-2';
import TechnicalEvaluation from './TechnicalEvaluation';
import { CircularProgress, Divider } from '@mui/material';
import { api } from '@/utils/api';
import { useTranslations } from 'next-intl';
import { type PropsAnalytic } from '../ParticipationAndTalent/TalentIndividual';
import { useMemo } from 'react';
import { FormatEvaluationsTech } from '@/utils/formatEvalations/evaluationsAnalytics';
import { centerTextPlugin } from '@/utils/pluginsChartjs/pluginDoughnut';
import TagsToIdea from './TagsToIdea';
import SectionEvaluationViability from './SectionEvaluationViability';
import ReturnOfInvestment from './ROI';
import type { Comment, ExpertAnswer, Idea, User } from '@prisma/client';
import {type FullField } from '@/components/ui-component/Admin/ExpertArea/RevisionModal';

export type ideaQualityOfIdeas = Idea & {
  revisions: (ExpertAnswer & {
    expertField: FullField;
    user: User;
    comment: Comment;
  })[];
}

const QualityOfIdeas = ({ rawDateStar, rawDateEnd }: PropsAnalytic) => {
  const t = useTranslations('Analytics.ViewQualityOfIdeas');

  const { data: ideasAll, isLoading: isLoadingIdeasAll } = api.ideas.getIdeasQualityOfIdeas.useQuery({
    gte: rawDateStar,
    lte: rawDateEnd
  });

  const [ideas, totalIdeas] = isLoadingIdeasAll ? [[], 0] : ideasAll ?? [[], 0];

  //Evaliations All ideas
  const EvaluationsIdeas = useMemo(() => {
    return ideas
      .map((idea) => {
        const { techAverage, FormatFromUser } = FormatEvaluationsTech(idea) as { techAverage: number; FormatFromUser: number[] };

        if (!isNaN(techAverage)) {
          return {
            techAverage,
            FormatFromUser: FormatFromUser[0]
          };
        }
      })
      .filter((ide) => ide);
  }, [ideas]);

  const evaluationAverageTotal = EvaluationsIdeas.reduce((acc, elem) => acc + (elem?.techAverage ?? 0), 0);

  //Evaluations refining stage
  const EvaluationsIdeaStageRefining = useMemo(() => {
    return ideas
      .filter((ideStage) => ideStage.status.LifeCycleGroup.order === 1)
      .map((idea) => {
        const { techAverage, FormatFromUser } = FormatEvaluationsTech(idea) as { techAverage: number; FormatFromUser: number[] };

        if (!isNaN(techAverage)) {
          return {
            techAverage,
            FormatFromUser: FormatFromUser[0]
          };
        }
      })
      .filter((ide) => ide);
  }, [ideas]);

  const TotalIdeasStageRefining = ideas.filter((ideStage) => ideStage.status.LifeCycleGroup.order === 1).length;

  const evaluationAverageTotalStageRefining = EvaluationsIdeaStageRefining.reduce((acc, elem) => acc + (elem?.techAverage ?? 0), 0);

  //Evaluations final stage

  const EvaluationsIdeaFinalStage = useMemo(() => {
    return ideas
      .filter((ideStage) => ideStage.status.LifeCycleGroup.order === 2)
      .map((idea) => {
        const { techAverage, FormatFromUser } = FormatEvaluationsTech(idea) as { techAverage: number; FormatFromUser: number[] };

        if (!isNaN(techAverage)) {
          return {
            techAverage,
            FormatFromUser: FormatFromUser[0]
          };
        }
      })
      .filter((ide) => ide);
  }, [ideas]);

  const TotalIdeasFinalStage = ideas.filter((ideStage) => ideStage.status.LifeCycleGroup.order === 2).length;

  const evaluationAverageTotalFinalStage = EvaluationsIdeaFinalStage.reduce((acc, elem) => acc + (elem?.techAverage ?? 0), 0);

  //Evaluations output stage

  const EvaluationsIdeaOutputStage = useMemo(() => {
    return ideas
      .filter((ideStage) => ideStage.status.LifeCycleGroup.order === 3)
      .map((idea) => {
        const { techAverage, FormatFromUser } = FormatEvaluationsTech(idea) as { techAverage: number; FormatFromUser: number[] };

        if (!isNaN(techAverage)) {
          return {
            techAverage,
            FormatFromUser: FormatFromUser[0]
          };
        }
      })
      .filter((ide) => ide);
  }, [ideas]);

  const TotalIdeasOutputStage = ideas.filter((ideStage) => ideStage.status.LifeCycleGroup.order === 3).length;

  const evaluationAverageTotalOutputStage = EvaluationsIdeaOutputStage.reduce((acc, elem) => acc + (elem?.techAverage ?? 0), 0);

  ChartJS.register(...registerables);

  //DonnutData

  const ideasWithAttachments = ideas.filter((idea) => idea.attachments.length > 0);
  const ideasWithoutAttachments = totalIdeas - ideasWithAttachments.length;

  const optionDonnut = {
    cutout: '92%',
    plugins: {
      legend: {
        display: false
      }
    }
  };
  const dataDonutAttachments = {
    labels: [t('ideas'), t('rest')],
    datasets: [
      {
        data: [ideasWithAttachments.length, ideasWithoutAttachments],
        backgroundColor: ['rgb(231,87,44)', 'rgb(204,204,204)'],
        borderWidth: 2
      }
    ]
  };

  //Ideas not repeated

  const IdeasNotRepeated = ideas.filter(
    (idea) =>
      idea.mainIdea.length === 0 && idea.duplicateIdea.length === 0 && idea.similarIdeasA.length === 0 && idea.similarIdeasB.length === 0
  );

  const IdeasRepeated = totalIdeas - IdeasNotRepeated.length;

  const dataDonutIdeasNotRepeated = {
    labels: [t('ideas'), t('rest')],
    datasets: [
      {
        data: [IdeasNotRepeated.length, IdeasRepeated],
        backgroundColor: ['rgb(231,87,44)', 'rgb(204,204,204)'],
        borderWidth: 2
      }
    ]
  };

  if (isLoadingIdeasAll) {
    return (
      <div className="flex justify-center">
        <CircularProgress />
      </div>
    );
  }

  const FormatDataChartjs = (EvaluationsData: ({ techAverage: number; FormatFromUser?: number } | undefined)[]) => {
    const formatFromUserNumber = EvaluationsIdeas[0]?.FormatFromUser || 0;
    const rangeStart = 0;
    const rangeEnd = formatFromUserNumber;
    const step = 20; // Definir el paso del rango (en este caso, 20)

    const labels = [];
    for (let i = rangeStart; i <= rangeEnd; i += step) {
      labels.push(i);
    }
    const dataByFormatFromUser: number[] = new Array(labels.length).fill(0);

    EvaluationsData?.forEach((data) => {
      const { techAverage } = data as { techAverage: number; FormatFromUser: number };
      const index = Math.floor((techAverage - rangeStart) / step);

      if (index >= 0 && index < dataByFormatFromUser.length) {
        dataByFormatFromUser[index]++;
      }
    });

    return { dataByFormatFromUser, labels };
  };

  // dataEvaluations All ideas
  const { dataByFormatFromUser: dataByAllIdeas, labels: labelsAllIdeas } = FormatDataChartjs(EvaluationsIdeas);

  // dataEvaluations StageRefining
  const { dataByFormatFromUser: dataByStageRefining, labels: labelsStageRefining } = FormatDataChartjs(EvaluationsIdeaStageRefining);

  // dataEvaluations FinalStage
  const { dataByFormatFromUser: dataByFinalStage, labels: labelsFinalStage } = FormatDataChartjs(EvaluationsIdeaFinalStage);

  // dataEvaluations OutputStage
  const { dataByFormatFromUser: dataByOutputStage, labels: labelsOutputStage } = FormatDataChartjs(EvaluationsIdeaOutputStage);

  return (
    <div>
      <div className="mt-9">
        <SectionEvaluationViability ideas={ideas} title={t('FeasibilityEvaluation')} />
        <div className="my-9">
          <h3>{t('TechnicalEvaluation')}</h3>
          <h5>{t('infoTechnical')}</h5>
          <div className="mt-9 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
            <div>
              <TechnicalEvaluation
                chartData={{
                  labels: labelsAllIdeas,
                  Tdata: dataByAllIdeas
                }}
                chartTexts={{
                  title: t('IdeasEvaluate'),
                  current: EvaluationsIdeas.length,
                  total: totalIdeas,
                  average: evaluationAverageTotal,
                  maxValue: EvaluationsIdeas[0]?.FormatFromUser ?? 0
                }}
              />
            </div>
            <div>
              <TechnicalEvaluation
                chartData={{
                  labels: labelsStageRefining,
                  Tdata: dataByStageRefining
                }}
                chartTexts={{
                  title: t('EvaluateStageRefining'),
                  current: EvaluationsIdeaStageRefining.length,
                  total: TotalIdeasStageRefining,
                  average: evaluationAverageTotalStageRefining,
                  maxValue: EvaluationsIdeas[0]?.FormatFromUser ?? 0
                }}
              />
            </div>
            <div>
              <TechnicalEvaluation
                chartData={{
                  labels: labelsFinalStage,
                  Tdata: dataByFinalStage
                }}
                chartTexts={{
                  title: t('EvaluateFinalStage'),
                  current: EvaluationsIdeaFinalStage.length,
                  total: TotalIdeasFinalStage,
                  average: evaluationAverageTotalFinalStage,
                  maxValue: EvaluationsIdeas[0]?.FormatFromUser ?? 0
                }}
              />
            </div>
            <div>
              <TechnicalEvaluation
                chartData={{
                  labels: labelsOutputStage,
                  Tdata: dataByOutputStage
                }}
                chartTexts={{
                  title: t('EvaluateOutputStage'),
                  current: EvaluationsIdeaOutputStage.length,
                  total: TotalIdeasOutputStage,
                  average: evaluationAverageTotalOutputStage,
                  maxValue: EvaluationsIdeas[0]?.FormatFromUser ?? 0
                }}
              />
            </div>
          </div>
        </div>
      </div>
      <Divider />
      <div className="my-9">
        <div className="mx-auto my-5 grid grid-cols-1 gap-5 sm:w-5/6 md:grid-cols-2">
          <div className="rounded-lg border border-gray-300 p-16 sm:mx-9 ">
            <Doughnut options={optionDonnut} data={dataDonutAttachments} plugins={[centerTextPlugin]} />
            <h4 className="my-3 text-center text-gray-500">{t('IdeasWithAttachments')}</h4>
          </div>
          <div className="rounded-lg border border-gray-300 p-16 sm:mx-9">
            <Doughnut options={optionDonnut} data={dataDonutIdeasNotRepeated} plugins={[centerTextPlugin]} />
            <h4 className="my-3 text-center text-gray-500">{t('IdeasNotRepeated')}</h4>
          </div>
        </div>
      </div>
      <TagsToIdea rawDateStar={rawDateStar} rawDateEnd={rawDateEnd} />

      <Divider />
      <ReturnOfInvestment />
    </div>
  );
};

export default QualityOfIdeas;
