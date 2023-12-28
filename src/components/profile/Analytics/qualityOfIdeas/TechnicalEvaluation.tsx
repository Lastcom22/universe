import React from 'react';
import { Chart as ChartJS, registerables } from 'chart.js';
import { Bar } from 'react-chartjs-2';
import { useTranslations } from 'next-intl';

type ChartTexts = {
    title: string;
    current: number;
    total: number;
    maxValue: number;
    average: number;
  };
  type ChartData = {
    labels: number[];
    Tdata: number[];
  }
  
  type TechnicalEvaluationProps = {
    chartData: ChartData;
    chartTexts: ChartTexts;
  };
  
  const TechnicalEvaluation: React.FC<TechnicalEvaluationProps> = ({
    chartData,
    chartTexts,
  }) => {
    const t = useTranslations('Analytics.ViewQualityOfIdeas');

    ChartJS.register(...registerables);
    const options = {
        plugins: {
            legend: {
              display: false // Oculta el cuadro de leyenda completo
            }
          },
        responsive: true,
        scales: {
          y: {
            beginAtZero: true,
            precision: 0
          }
        },
        ticks: {
            stepSize: 1,
          }
      };
    
    const data = {
        labels: chartData.labels,
        datasets: [
          {
            label: '',
            data: chartData.Tdata,
            fill: true,
            backgroundColor: 'rgba(75, 192, 192)',
            borderColor: 'rgba(75, 192, 192, 1)'
          },
        ]
    };

    const totalPercent = ((chartTexts.current / chartTexts.total) * 100)

    const averagePercent = chartTexts.average / chartTexts.current;

    return (
        <div>
          <div>
            <h4>{chartTexts.title}</h4>
            <h5><b className={`text-5xl ${chartTexts.current === 0 ? 'text-gray-300': ''}`}>{chartTexts.current} </b>{`de ${chartTexts.total}`}</h5>
            <p>{`${t('equivalentTo')} ${isNaN(totalPercent) ? 0: totalPercent.toFixed(0)}%`}</p>
          </div>
          <div className="mt-8">
            <p>{`${t('AverageScore')} ${isNaN(averagePercent) ? 0 : (averagePercent).toFixed(0)} / ${chartTexts.maxValue}`}</p>
            <Bar options={options} data={data} />
          </div>
        </div>
    );
}

export default TechnicalEvaluation;