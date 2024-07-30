/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable @typescript-eslint/ban-ts-comment */
import { Chart as ChartJS, registerables } from 'chart.js';
import { Doughnut } from 'react-chartjs-2';
import TechnicalEvaluation from './TechnicalEvaluation';
import { CircularProgress, Divider } from '@mui/material';
import { api } from '@/utils/api';
import { useTranslations } from 'next-intl';
import { type PropsAnalytic } from '../ParticipationAndTalent/TalentIndividual';
import { centerTextPlugin } from '@/utils/pluginsChartjs/pluginDoughnut';
import TagsToIdea from './TagsToIdea';
import SectionEvaluationViability from './SectionEvaluationViability';
import ReturnOfInvestment from './ROI';
import type { Comment, ExpertAnswer, Idea, User } from '@prisma/client';
import { type FullField } from '@/components/ui-component/Admin/ExpertArea/RevisionModal';

export type ideaQualityOfIdeas = Idea & {
  revisions: (ExpertAnswer & {
    expertField: FullField;
    user: User;
    comment?: Comment | null;
  })[];
};

const QualityOfIdeas = ({ rawDateStar, rawDateEnd, release_date }: PropsAnalytic & {release_date: string}) => {
  const t = useTranslations('Analytics.ViewQualityOfIdeas');

  const { data, isLoading: isLoadingIdeasAll } = api.analytics.getIdeasEvaluations.useQuery({
    gte: rawDateStar,
    lte: rawDateEnd
  });

  if (!data) return <>...</>;

  ChartJS.register(...registerables);

  const {
    ideasWithAttachments,
    ideasWithoutAttachments,
    IdeasNotRepeated,
    IdeasRepeated,
    EvaluationsIdeas,
    dataByAllIdeas,
    evaluationAverageTotal,
    formatFromUserNumber,
    labelsAllIdeas,
    totalIdeas,
    EvaluationsIdeaStageRefining,
    TotalIdeasStageRefining,
    dataByStageRefining,
    evaluationAverageTotalStageRefining,
    labelsStageRefining,
    EvaluationsIdeaFinalStage,
    EvaluationsIdeaOutputStage,
    TotalIdeasFinalStage,
    TotalIdeasOutputStage,
    dataByFinalStage,
    dataByOutputStage,
    evaluationAverageTotalFinalStage,
    evaluationAverageTotalOutputStage,
    labelsFinalStage,
    labelsOutputStage,
    GroupedData
  } = data;

  //DonnutData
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
        data: [ideasWithAttachments, ideasWithoutAttachments],
        backgroundColor: ['rgb(231,87,44)', 'rgb(204,204,204)'],
        borderWidth: 2
      }
    ]
  };

  //Ideas not repeated
  const dataDonutIdeasNotRepeated = {
    labels: [t('ideas'), t('rest')],
    datasets: [
      {
        data: [IdeasNotRepeated, IdeasRepeated],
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

  console.log(formatFromUserNumber);

  return (
    <div>
      <div className="mt-9">
        <SectionEvaluationViability groupedData={GroupedData} title={t('FeasibilityEvaluation')} /> 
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
                  current: EvaluationsIdeas,
                  total: totalIdeas,
                  average: evaluationAverageTotal,
                  maxValue: formatFromUserNumber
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
                  current: EvaluationsIdeaStageRefining,
                  total: TotalIdeasStageRefining,
                  average: evaluationAverageTotalStageRefining,
                  maxValue: formatFromUserNumber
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
                  current: EvaluationsIdeaFinalStage,
                  total: TotalIdeasFinalStage,
                  average: evaluationAverageTotalFinalStage,
                  maxValue: formatFromUserNumber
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
                  current: EvaluationsIdeaOutputStage,
                  total: TotalIdeasOutputStage,
                  average: evaluationAverageTotalOutputStage,
                  maxValue: formatFromUserNumber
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
      <ReturnOfInvestment release_date={release_date}/>
    </div>
  );
};

export default QualityOfIdeas;
