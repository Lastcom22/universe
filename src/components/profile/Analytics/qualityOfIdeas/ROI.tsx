import React, { useEffect, useState } from 'react';
import { Line } from 'react-chartjs-2';
import { Chart as ChartJS, registerables } from 'chart.js';
import type { Idea, LifeCycle } from "@prisma/client";

ChartJS.register(...registerables);

interface ReturnOfInvestmentProps {
  ideas: (Idea & {status: LifeCycle})[];
}

const ReturnOfInvestment: React.FC<ReturnOfInvestmentProps> = ({ ideas }) => {
  const [dataImplanted, setDataImplanted] = useState<number[]>([]);
  const [dataLatente, setDataLatente] = useState<number[]>([]);
  const [labels, setLabels] = useState<string[]>([]);

  useEffect(() => {
    const dataImplanted: number[] = [];
    const dataLatente: number[] = [];
    let acumuladoImplanted = 0;
    let acumuladoLatente = 0;
  
    ideas.forEach((idea) => {
      const fecha = new Date(idea.createdAt);
  
      // Convertir ROI a tipo numérico
      const roiNumeric = parseFloat(idea.ROI);
  
      if (!isNaN(roiNumeric)) {
        const mes = fecha.getMonth() + 1; // Ajusta para obtener el rango de 1 a 12
  
        if (idea.status.name.includes('implanted')) {
          acumuladoImplanted += roiNumeric;
          dataImplanted[mes] = (dataImplanted[mes] || 0) + acumuladoImplanted;
        } else {
          acumuladoLatente += roiNumeric;
          dataLatente[mes] = (dataLatente[mes] || 0) + acumuladoLatente;
        }
      }
    });
  
    setDataImplanted(dataImplanted);
    setDataLatente(dataLatente);
  
    // Genera un rango de fechas entre startDate y endDate
    const startDate = new Date('2023-01-01');
    const endDate = new Date();
    const dateRange = getDateRange(startDate, endDate);
  
    // Formatea las fechas para mostrar solo los meses
    setLabels(dateRange.map(date => getFormattedMonth(date)));
  
  }, [ideas]);

  console.log(dataImplanted)
  

  const optionsRoi = {
    responsive: true,
    scales: {
      y: {
        beginAtZero: true,
        precision: 0,
      },
    },
  };

  const dataRoi = {
    labels: labels,
    datasets: [
      {
        label: `ROI Latente acumulado por mes`,
        data: dataLatente,
        fill: true,
        backgroundColor: 'rgba(75,192,192,0.2)',
        borderColor: 'rgba(75,192,192,1)',
      },
      {
        label: `ROI Estado 1 acumulado por mes`,
        data: dataImplanted,
        fill: false,
        backgroundColor: 'rgba(255, 99, 132, 0.2)',
        borderColor: 'rgba(255, 99, 132, 1)',
      },
    ],
  };

  return (
    <div className="my-9">
      <h3>Return of Investment (€)</h3>
      <Line options={{ ...optionsRoi }} data={dataRoi} />
    </div>
  );
};

export default ReturnOfInvestment;

// Función para obtener un rango de fechas entre startDate y endDate
function getDateRange(startDate: Date, endDate: Date): Date[] {
  const dateRange: Date[] = [];
  let currentDate = startDate;

  while (currentDate <= endDate) {
    dateRange.push(new Date(currentDate));
    currentDate.setMonth(currentDate.getMonth() + 1);
  }

  return dateRange;
}

// Función para formatear una fecha a 'Mes Año'
function getFormattedMonth(date: Date): string {
  const options = { month: 'long', year: 'numeric' };
  return date.toLocaleDateString(undefined, options);
}
