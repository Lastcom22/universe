/* eslint-disable @typescript-eslint/no-non-null-assertion */
/* eslint-disable @typescript-eslint/no-unsafe-return */
/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
import type { FullField } from '@/components/ui-component/Admin/ExpertArea/RevisionModal';
import { FormatEvaluationsTech } from '@/utils/formatEvalations/evaluationsAnalytics';
import type { Comment, ExpertAnswer, User } from '@prisma/client';
import { useMemo } from 'react';
import { Chart as ChartJS, registerables } from 'chart.js';
import { Bubble } from 'react-chartjs-2';
import { api } from '@/utils/api';
import { CircularProgress } from '@mui/material';
import Image from 'next/image';
import { type ideaQualityOfIdeas } from './ViewQualityOfIdeas';

type FieldData = { id: string; beneficio?: string; coste?: string; plazo?: string };

type CategorizedData = {
  beneficio: Map<number, FieldData>;
  coste: Map<number, FieldData>;
  plazo: Map<number, FieldData>;
};

type Item = { id: number; Plazo: string; beneficio: string; coste: string };

type GroupedData = Record<string, { data: Item[]; count: number }>;

const SectionEvaluationViability = ({ ideas, title }: { ideas: ideaQualityOfIdeas[]; title: string }) => {
  const { data, isLoading } = api.expertFormField.expertFormQuestion.useQuery();

  ChartJS.register(...registerables);

  const viabilidad = useMemo(() => {
    return ideas
      .map((idea) => {
        const { viabilityAverage, FormatFromUserViabilityAverage } = FormatEvaluationsTech(idea, true) as {
          viabilityAverage: number;
          FormatFromUserViabilityAverage: (ExpertAnswer & {
            expertField: FullField;
            user: User;
            comment: Comment;
          })[][];
        };

        if (!isNaN(viabilityAverage)) {
          return {
            viabilityAverage,
            FormatFromUser: FormatFromUserViabilityAverage[0]
          };
        }
      })
      .filter((ide) => ide);
  }, [ideas]);

  if (isLoading || !data) {
    return (
      <div className="flex justify-center">
        <CircularProgress />
      </div>
    );
  }

  const labels_y = data
    .find((ques) => ques.name.includes('Beneficio'))
    ?.fields.filter((fieldFilter) => fieldFilter.weight >= 0)
    .sort((a, b) => a.weight - b.weight)
    .map((field) => field.name);

  const labels_x = data
    .find((ques) => ques.name.includes('Coste'))
    ?.fields.filter((fieldFilter) => fieldFilter.weight >= 0)
    .sort((a, b) => b.weight - a.weight)
    .map((field) => field.name);

  const labels_Plazo = data
    .find((ques) => ques.name.includes('Plazo'))
    ?.fields.filter((fieldFilter) => fieldFilter.weight >= 0)
    .map((field) => field.name);

  if (!labels_y || !labels_x || !labels_Plazo) return <></>;

  const categorizedData: CategorizedData = viabilidad.reduce(
    (acc, item) => {
      const expertFields = item?.FormatFromUser;

      if (!expertFields) return acc;

      expertFields.forEach((field) => {
        const category = field.expertField?.questions?.name;
        const name = field.expertField?.name;
        const id = field.ideaId;

        if (category.includes('Beneficio') && name && id) {
          if (!acc.beneficio.has(id)) {
            acc.beneficio.set(id, { id, beneficio: name });
          }
        } else if (category.includes('Coste') && name && id) {
          if (!acc.coste.has(id)) {
            acc.coste.set(id, { id, coste: name });
          }
        } else if (category.includes('Plazo') && name && id) {
          if (!acc.plazo.has(id)) {
            acc.plazo.set(id, { id, plazo: name });
          }
        }
      });

      return acc;
    },
    { beneficio: new Map(), coste: new Map(), plazo: new Map() }
  );

  function getRandomColor(): string {
    const letters = '0123456789ABCDEF';
    let color = '#';
    for (let i = 0; i < 6; i++) {
      color += letters[Math.floor(Math.random() * 16)];
    }
    return color;
  }

  const plazoColorMapping: Record<string, string> = {};
  labels_Plazo?.forEach((label) => {
    if (label.includes('Baja')) {
      plazoColorMapping[label] = 'rgba(55, 255, 130, 0.6)';
    } else if (label.includes('Media')) {
      plazoColorMapping[label] = 'rgba(220, 230, 0, 0.6)';
    } else if (label.includes('Alta')) {
      plazoColorMapping[label] = 'rgba(255, 0, 0, 0.6)';
    } else {
      plazoColorMapping[label] = getRandomColor();
    }
  });

  // Formar el arreglo final
  const formattedData = Array.from(categorizedData.beneficio).map(([id, beneficioObj]) => {
    const costeObj = categorizedData.coste.get(id);
    const plazoObj = categorizedData.plazo.get(id);

    return {
      id,
      beneficio: beneficioObj.beneficio ?? 'No disponible',
      coste: costeObj?.coste ?? 'No disponible',
      Plazo: plazoObj?.plazo ?? 'No disponible'
    };
  });

  const groupedData = formattedData.reduce((groups: GroupedData, item: Item) => {
    const key = `${item.Plazo}_${item.beneficio}_${item.coste}`;

    if (!groups[key]) {
      groups[key] = {
        data: [],
        count: 0
      };
    }

    if (groups[key]) {
      groups[key]!.data.push(item);
      groups[key]!.count++;
    }

    return groups;
  }, {} as GroupedData);

  const titleY = data.find((q) => q.name.includes('Beneficio'))?.name ?? 'Beneficio';
  const titlex = data.find((q) => q.name.includes('Coste'))?.name ?? 'Coste';
  const plazo = data.find((q) => q.name.includes('Plazo'))?.name ?? 'Plazo';

  const groupedDatasets = Object.values(groupedData).map((group) => {
    const { data, count } = group;

    if (data.length === 0) {
      return {
        data: [],
        backgroundColor: 'rgba(75, 192, 192, 0.6)',
        borderColor: 'rgba(255, 255, 255, 1)',
        borderWidth: 1
      };
    }

    const { Plazo, beneficio, coste } = data[0]!;

    return {
      data: [
        {
          x: labels_x.indexOf(coste),
          y: labels_y.indexOf(beneficio),
          r: count * 5,
          label: [`Total Ideas: ${count}`, `${titleY}: ${beneficio}`, `${titlex}: ${coste}`, `${plazo}: ${Plazo}`]
        }
      ],
      backgroundColor: plazoColorMapping[Plazo] || 'rgba(75, 192, 192, 0.6)',
      borderColor: 'rgba(255, 255, 255, 1)',
      borderWidth: 1
    };
  });

  const chartData = {
    datasets: groupedDatasets // Cambio en la estructura de chartData
  };

  const options = {
    scales: {
      x: {
        ticks: {
          callback: (value: any) => labels_x[value] // Etiquetas del eje X
        },
        title: {
          display: true,
          text: titlex,
          font: {
            family: 'Comic Sans MS',
            size: 20,
            weight: 'bold',
            lineHeight: 1.2
          },
          padding: { top: 20, left: 0, right: 0, bottom: 0 }
        }
      },
      y: {
        ticks: {
          callback: (value: any) => labels_y[value] // Etiquetas del eje Y
        },
        title: {
          display: true,
          text: titleY,
          font: {
            family: 'Comic Sans MS',
            size: 20,
            weight: 'bold',
            lineHeight: 1.2
          },
          padding: { top: 20, left: 0, right: 0, bottom: 0 }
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

  return (
    <>
      {chartData.datasets && chartData.datasets.length > 0 ? (
        <>
          <h3>{title}</h3>
          <div className="my-14">
            <Bubble data={chartData} options={options} />
          </div>
        </>
      ) : (
        <>
          <div className="h-full w-full">
            <Image
              alt="Image Default.."
              src={'/assets/images/imageDefaultEvaluationAnalytics.png'}
              width={500}
              height={500}
              className="align-center m-auto mt-5 h-auto max-h-96 w-full text-center"
            />
          </div>
        </>
      )}
    </>
  );
};

export default SectionEvaluationViability;
