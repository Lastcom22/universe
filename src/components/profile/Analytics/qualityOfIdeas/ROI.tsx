import React, { useEffect, useState } from 'react';
import { Line } from 'react-chartjs-2';
import { Chart as ChartJS, registerables } from 'chart.js';
import { api } from '@/utils/api';
import { useTranslations } from 'next-intl';
import Image from 'next/image';

ChartJS.register(...registerables);

const ReturnOfInvestment = ({release_date}: {release_date: string }) => {
  const t = useTranslations('Analytics.ViewQualityOfIdeas');
  const [dataImplanted, setDataImplanted] = useState<number[]>([]);
  const [dataLatente, setDataLatente] = useState<number[]>([]);
  const [labels, setLabels] = useState<string[]>([]);
  const [interval, setInterval] = useState<string>('day');

  const { data: roiData, isLoading: isLoadingROI } = api.analytics.getROIAnalytics.useQuery({
    gte: release_date,
  });

  useEffect(() => {
    if (roiData) {
      setLabels(roiData.labels);
      setDataImplanted(roiData.dataImplanted);
      setDataLatente(roiData.dataLatente);
      setInterval(roiData.interval);
    }
  }, [roiData]);

  const optionsRoi = {
    responsive: true,
    scales: {
      y: {
        beginAtZero: true,
        precision: 0,
      },
    },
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
        borderColor: 'rgba(75,192,192,1)',
      },
      {
        label: `${t('ROIImplantado')} ${t(interval)}`,
        data: dataImplanted,
        fill: true,
        backgroundColor: 'rgba(255, 99, 132, 0.2)',
        borderColor: 'rgba(255, 99, 132, 1)',
      },
    ],
  };

  if (isLoadingROI) return <>...</>;

  return (
    <div className="my-9">
      <h3>Return of Investment (€)</h3>
      {clearDataLatente && clearDataImplanted ? (
        <div className="h-full w-full">
          <Image
            alt="Image Default.."
            src={'/assets/images/AnalyticsNone.png'}
            width={500}
            height={500}
            className="align-center m-auto mt-5 h-auto max-h-96 w-full text-center"
          />
        </div>
      ) : (
        <Line options={{ ...optionsRoi }} data={dataRoi} />
      )}
    </div>
  );
};

export default ReturnOfInvestment;
