import React, { useEffect, useState } from 'react';
import { Line } from 'react-chartjs-2';
import { Chart as ChartJS, registerables } from 'chart.js';
import { api } from '@/utils/api';
import { useTranslations } from 'next-intl';
import Image from 'next/image';

ChartJS.register(...registerables);

const ReturnOfInvestment = () => {
  const t = useTranslations('Analytics.ViewQualityOfIdeas');
  const [dataImplanted, setDataImplanted] = useState<number[]>([]);
  const [dataLatente, setDataLatente] = useState<number[]>([]);
  const [labels, setLabels] = useState<string[]>([]);
  const [interval, setInterval] = useState<string>('day');

  const { data: ideasAll, isLoading: isLoadingIdeasAll } = api.ideas.getAll.useQuery();

  const [ideas] = isLoadingIdeasAll ? [[], 0] : ideasAll ?? [[], 0];

  useEffect(() => {
    const dataImplanted: number[] = [];
    const dataLatente: number[] = [];
    let acumuladoImplanted = 0;
    let acumuladoLatente = 0;

    const startDate = new Date('2024-01-01');
    const currentDate = new Date();
    currentDate.setDate(currentDate.getDate() + 1);

    const timeDiff = currentDate.getTime() - startDate.getTime();

    let interval: 'day' | 'month' | 'year';
    if (timeDiff < 33 * 24 * 60 * 60 * 1000) {
      interval = 'day';
    } else if (timeDiff < 3000 * 24 * 60 * 60 * 1000) {
      interval = 'month';
    } else {
      interval = 'year';
    }
    setInterval(interval);

    const labels: string[] = [];

    let date = startDate;
    while (date <= currentDate) {
      labels.push(getFormattedDate(date));

      const ideasOnDate = ideas.filter((idea) => {
        const ideaDate = new Date(idea.createdAt);
        if (interval === 'month') {
          return isSameMonth(ideaDate, date) && idea.ROI;
        } else if (interval === 'year') {
          return isSameYear(ideaDate, date) && idea.ROI;
        } else {
          return isSameDay(ideaDate, date) && idea.ROI;
        }
      });

      ideasOnDate.forEach((idea) => {
        const roiNumeric = parseFloat(idea.ROI ?? '');

        if (!isNaN(roiNumeric)) {
          if (
            idea.status.name.toLowerCase().includes('implantado') ||
            idea.status.name.toLowerCase().includes('implantato') ||
            idea.status.name.toLowerCase().includes('implanted')
          ) {
            acumuladoImplanted += roiNumeric;
          } else {
            acumuladoLatente += roiNumeric;
          }
        }
      });

      dataImplanted.push(acumuladoImplanted);
      dataLatente.push(acumuladoLatente);

      date = getNextDate(date, interval);
    }

    setLabels(labels);
    setDataImplanted(dataImplanted);
    setDataLatente(dataLatente);
  }, [ideas]);

  const optionsRoi = {
    responsive: true,
    scales: {
      y: {
        beginAtZero: true,
        precision: 0
      }
    }
  };

  const clearDataLatente = dataLatente.every((numero) => numero === 0);
  const clearDataImplanted = dataImplanted.every((numero) => numero === 0);

  const dataRoi = {
    labels: labels,
    datasets: [
      {
        label: `${t('ROILatent')} ${t(interval)}`,
        data: dataLatente,
        fill: true,
        backgroundColor: 'rgba(75,192,192,0.2)',
        borderColor: 'rgba(75,192,192,1)'
      },
      {
        label: `${t('ROIImplantado')} ${t(interval)}`,
        data: dataImplanted,
        fill: true,
        backgroundColor: 'rgba(255, 99, 132, 0.2)',
        borderColor: 'rgba(255, 99, 132, 1)'
      }
    ]
  };

  return (
    <div className="my-9">
      <h3>Return of Investment (€)</h3>
      {clearDataLatente && clearDataImplanted ? (
        <>
          <div className="h-full w-full">
            <Image
              alt="Image Default.."
              src={'/assets/images/AnalyticsNone.png'}
              width={500}
              height={500}
              className="align-center m-auto mt-5 h-auto max-h-96 w-full text-center"
            />
          </div>
        </>
      ) : (
        <>
          <Line options={{ ...optionsRoi }} data={dataRoi} />
        </>
      )}
    </div>
  );
};

export default ReturnOfInvestment;

// Función para formatear una fecha a 'YYYY-MM-DD'
function getFormattedDate(date: Date): string {
  const options: Intl.DateTimeFormatOptions = { year: 'numeric', month: '2-digit', day: '2-digit' };
  return date.toLocaleDateString(undefined, options);
}

function isSameDay(date1: Date, date2: Date): boolean {
  return date1.getFullYear() === date2.getFullYear() && date1.getMonth() === date2.getMonth() && date1.getDate() === date2.getDate();
}
function isSameMonth(date1: Date, date2: Date): boolean {
  return date1.getFullYear() === date2.getFullYear() && date1.getMonth() === date2.getMonth();
}

function isSameYear(date1: Date, date2: Date): boolean {
  return date1.getFullYear() === date2.getFullYear();
}

function getNextDate(date: Date, interval: 'day' | 'week' | 'month' | 'year'): Date {
  const newDate = new Date(date);

  switch (interval) {
    case 'day':
      newDate.setDate(newDate.getDate() + 1);
      break;
    case 'week':
      newDate.setDate(newDate.getDate() + 7);
      break;
    case 'month':
      newDate.setMonth(newDate.getMonth() + 1);
      break;
    case 'year':
      newDate.setFullYear(newDate.getFullYear() + 1);
      break;
    default:
      break;
  }

  return newDate;
}
