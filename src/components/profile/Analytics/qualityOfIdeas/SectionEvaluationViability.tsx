/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable @typescript-eslint/no-non-null-assertion */
/* eslint-disable @typescript-eslint/no-unsafe-return */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
import { Chart as ChartJS, registerables } from 'chart.js';
import { Bubble } from 'react-chartjs-2';
import { api } from '@/utils/api';
import { CircularProgress } from '@mui/material';
import Image from 'next/image';

type FieldData = { id: string; beneficio?: string; coste?: string; plazo?: string };

export type CategorizedData = {
  beneficio: Map<number, FieldData>;
  coste: Map<number, FieldData>;
  plazo: Map<number, FieldData>;
};

type Item = { id: number; Plazo: string; beneficio: string; coste: string };

export type GroupedData = Record<string, { data: Item[]; count: number }>;

const SectionEvaluationViability = ({ groupedData, title }: { groupedData: GroupedData; title: string }) => {
  const { data, isLoading } = api.expertFormField.expertFormQuestion.useQuery();

  ChartJS.register(...registerables);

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

  function getRandomColor(): string {
    const letters = '0123456789ABCDEF';
    let color = '#';
    const array = new Uint8Array(6);
    crypto.getRandomValues(array);
    for (let i = 0; i < 6; i++) {
      const value = array[i];
      if (value !== undefined) {
        color += letters[value % 16];
      }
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
