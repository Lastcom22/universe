/* eslint-disable @typescript-eslint/no-unsafe-return */
/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable @typescript-eslint/ban-ts-comment */
import { Chart as ChartJS, registerables } from 'chart.js';
import { Bubble, Doughnut, Line } from 'react-chartjs-2';
import TechnicalEvaluation from './TechnicalEvaluation';
import { CircularProgress, Divider } from '@mui/material';
import { api } from '@/utils/api';
import type { Comment, ExpertAnswer, User } from '@prisma/client';
import { useTranslations } from 'next-intl';
import { type PropsAnalytic } from '../ParticipationAndTalent/TalentIndividual';
import { useMemo } from 'react';
import { FormatEvaluationsTech } from '@/utils/formatEvalations/evaluationsAnalytics';
import { centerTextPlugin } from '@/utils/pluginsChartjs/pluginDoughnut';
import TagsToIdea from './TagsToIdea';
import type{ FullField } from '@/components/ui-component/Admin/ExpertArea/RevisionModal';

interface GroupedComments {
  [key: string]: Comment[];
}

const QualityOfIdeas = ({ rawDateStar, rawDateEnd }: PropsAnalytic) => {
  const t = useTranslations('Analytics.ViewQualityOfIdeas');

  const { data: ideasAll, isLoading: isLoadingIdeasAll } = api.ideas.getAll.useQuery({
    filters: { AND: [{ createdAt: { gte: rawDateStar, lte: rawDateEnd } }] }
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

  const ideasWithAttachments = ideas.filter((idea)=> idea.attachments.length > 0)
  const ideasWithoutAttachments = totalIdeas - ideasWithAttachments.length

  const optionDonnut = {
    cutout: '92%',
    plugins: {
      legend: {
        display: false
      }
    }
  };
  const dataDonutAttachments = {
    labels: ['Ideas', 'Rest'],
    datasets: [
      {
        data: [ideasWithAttachments.length, ideasWithoutAttachments],
        backgroundColor: ['rgb(231,87,44)', 'rgb(204,204,204)'],
        borderWidth: 2
      }
    ]
  };

  //Ideas not repeated

  const IdeasNotRepeated = ideas.filter(idea =>
    idea.mainIdea.length === 0 &&
    idea.duplicateIdea.length === 0 &&
    idea.similarIdeasA.length === 0 &&
    idea.similarIdeasB.length === 0
  );

 const IdeasRepeated = totalIdeas - IdeasNotRepeated.length;

  const dataDonutIdeasNotRepeated = {
    labels: ['Ideas', 'Rest'],
    datasets: [
      {
        data: [IdeasNotRepeated.length, IdeasRepeated],
        backgroundColor: ['rgb(231,87,44)', 'rgb(204,204,204)'],
        borderWidth: 2
      }
    ]
  };

  //Evaluations viabilidad!!

  const viabilidad = useMemo(() => {
    return ideas.map((idea) => {
        const { viabilityAverage, FormatFromUserViabilityAverage } = FormatEvaluationsTech(idea, true) as { viabilityAverage: number; FormatFromUserViabilityAverage: (ExpertAnswer & {
          expertField: FullField;
          user: User;
          comment: Comment;
        })[] };

        if (!isNaN(viabilityAverage)) {
          return {
            viabilityAverage,
            FormatFromUser: FormatFromUserViabilityAverage[0]
          };
        }
      })
      .filter((ide) => ide);
  }, [ideas]);

  console.log(viabilidad)

  // const categorizedData = viabilidad.reduce(
  //   (acc, item) => {
  //     const category = item?.FormatFromUser?.expertField?.questions?.name;
  //     const name = item?.FormatFromUser?.expertField?.name;
  //     if (category === 'beneficio') {
  //       acc.beneficio.push({ id: item?.FormatFromUser?.expertField.id, beneficio: name });
  //     } else if (category === 'coste') {
  //       acc.coste.push({ id: item?.FormatFromUser?.expertField.id, coste: name });
  //     }
  //     return acc;
  //   },
  //   { beneficio: [], coste: [] }
  // );
  
  // // Unir los datos con las mismas IDs

  // console.log(categorizedData)

  

  const data = [
    { id: 1, beneficio: 'alto', coste: 'bajo' },
    { id: 5, beneficio: 'alto', coste: 'bajo' },
    { id: 2, beneficio: 'medio', coste: 'alto' },
    { id: 3, beneficio: 'bajo', coste: 'medio' }
  ];
  
  const labelsA = ['bajo', 'medio', 'alto'];
  
  const datasets = data.map(item => {
    return {
      label: '',
      data: [
        {
          x: labelsA.indexOf(item.coste), // Asigna el índice correspondiente a 'coste'
          y: labelsA.indexOf(item.beneficio), // Asigna el índice correspondiente a 'beneficio'
          r: 10, // Tamaño de la burbuja,
          label: `Beneficio: ${item.beneficio}, Coste: ${item.coste}` // Etiqueta personalizada para la burbuja
        }
      ],
      backgroundColor: 'rgba(75, 192, 192, 0.4)', // Color de las burbujas
      borderColor: 'rgba(75, 192, 192, 1)', // Color del borde de las burbujas
    };
  });
  
  const chartData = {
    datasets
  };
  
  const options = {
    scales: {
      x: {
        ticks: {
          callback: (value: any) => labelsA[value] // Etiquetas del eje X
        },
        title: {
          display: true,
          text: 'Coste',
          font: {
            family: 'Comic Sans MS',
            size: 20,
            weight: 'bold',
            lineHeight: 1.2,
          },
          padding: {top: 20, left: 0, right: 0, bottom: 0}
        }
      },
      y: {
        ticks: {
          callback: (value: any) => labelsA[value] // Etiquetas del eje Y
        },
        title: {
          display: true,
          text: 'Beneficio',
          font: {
            family: 'Comic Sans MS',
            size: 20,
            weight: 'bold',
            lineHeight: 1.2,
          },
          padding: {top: 20, left: 0, right: 0, bottom: 0}
        } 
      }
    },
    plugins: {
      legend: {
        display: false
      },
      tooltip: {
        callbacks: {
          label: (context: any) => {
            const dataLabel = context.dataset.data[context.dataIndex].label;
            return dataLabel;
          }
        }
      }
    }
  };


  const DateEnd = new Date();
  const DateStart = new Date();
  DateStart.setMonth(DateStart.getMonth() - 1);

  const timeDiff = DateEnd.getTime() - DateStart.getTime();

  const { data: commentsData, isLoading: commentsIsLoading } = api.comment.getAll.useQuery();

  if (commentsIsLoading || isLoadingIdeasAll) {
    return (
      <div className="flex justify-center">
        <CircularProgress />
      </div>
    );
  }

  let interval;
  if (timeDiff < 33 * 24 * 60 * 60 * 1000) {
    interval = 'day';
  } else if (timeDiff < 365 * 24 * 60 * 60 * 1000) {
    interval = 'week';
  } else {
    interval = 'month';
  }

  function groupCommentsByInterval(comments: Comment[], interval: string) {
    const groupedComments: GroupedComments = {};

    const startDate = new Date(DateStart); // Fecha de inicio
    const endDate = new Date(DateEnd); // Fecha de fin
    const currentDate = new Date(startDate);

    let key: string | undefined; // Especificamos que key puede ser una cadena o undefined

    // ...

    while (currentDate <= endDate) {
      if (interval === 'day') {
        const isoString = currentDate.toISOString();
        if (isoString) {
          key = isoString.split('T')[0];
        }
      } else if (interval === 'week') {
        const weekStart = new Date(currentDate);
        weekStart.setDate(currentDate.getDate() - currentDate.getDay()); // Inicio de la semana
        const isoString = weekStart.toISOString();
        if (isoString) {
          key = isoString.split('T')[0];
        }
      } else {
        const isoString = currentDate.toISOString();
        if (isoString) {
          key = isoString.split('-').slice(0, 2).join('-');
        }
      }

      if (key !== undefined) {
        if (!groupedComments[key]) {
          groupedComments[key] = [];
        }
      }

      currentDate.setDate(currentDate.getDate() + 1); // Avanzar al siguiente día
    }
    comments.forEach((comment) => {
      const create = new Date(comment.createdAt);

      let key: string | undefined;
      if (interval === 'day') {
        key = create.toISOString().split('T')[0];
      } else if (interval === 'week') {
        const weekStart = new Date(create);
        weekStart.setDate(create.getDate() - create.getDay());
        key = weekStart.toISOString().split('T')[0];
      } else {
        key = create.toISOString().split('-').slice(0, 2).join('-');
      }

      if (key !== undefined) {
        groupedComments[key]?.push(comment);
      }
    });

    return groupedComments;
  }
  // @ts-ignore
  const groupedComments = groupCommentsByInterval(commentsData, interval);

  const labels = Object.keys(groupedComments);
  const dataValues = labels.map((label) => groupedComments[label]?.length || 0);

  const optionsRoi = {
    responsive: true,
    scales: {
      y: {
        beginAtZero: true,
        precision: 0
      }
    }
  };
  const dataRoi = {
    labels: labels,
    datasets: [
      {
        label: `ROI Latente acumulado por ${interval}`,
        data: dataValues,
        fill: true,
        backgroundColor: 'rgba(75,192,192,0.2)',
        borderColor: 'rgba(75,192,192,1)'
      },
      {
        label: `ROI Implementadas acumulado por ${interval}`,
        data: [0],
        fill: false,
        backgroundColor: 'rgba(255, 99, 132, 0.2)',
        borderColor: 'rgba(255, 99, 132, 1)'
      }
    ]
  };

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
        <h3>{t('FeasibilityEvaluation')}</h3>
        <div className="my-14">
          <Bubble data={chartData} options={options}/>
        </div>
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
      <TagsToIdea rawDateStar={rawDateStar} rawDateEnd={rawDateEnd}/>

      <Divider />
      <div className="my-9">
        <h3>{t('ReturnOfInvestment')} (€)</h3>
        <Line options={{ ...optionsRoi }} data={dataRoi} />
      </div>
    </div>
  );
};

export default QualityOfIdeas;
