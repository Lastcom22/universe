import React from 'react';
import { Chart as ChartJS, registerables } from 'chart.js';
import { Bar } from 'react-chartjs-2';

type ChartTexts = {
    title: string;
    current: number;
    total: string;
    percent: string;
    average: string;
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

    return (
        <div>
          <div>
            <h4>{chartTexts.title}</h4>
            <h5><b className='text-5xl'>{chartTexts.current} </b>{chartTexts.total}</h5>
            <p>{chartTexts.percent}</p>
          </div>
          <div className="mt-8">
            <p>{chartTexts.average}</p>
            <Bar options={options} data={data} />
          </div>
        </div>
    );
}

export default TechnicalEvaluation;