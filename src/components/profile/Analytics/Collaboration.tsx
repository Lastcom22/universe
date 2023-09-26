/* eslint-disable @typescript-eslint/ban-ts-comment */
/* eslint-disable @typescript-eslint/no-unsafe-return */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-argument */
/* eslint-disable @typescript-eslint/no-unsafe-call */
import React from 'react';
import { api } from '@/utils/api';
import { Chart as ChartJS, registerables } from 'chart.js';
import { Line } from 'react-chartjs-2';
import CardGeneral from '@/components/ui-component/CardAnalyticsGeneral';
import type { Comment } from '@prisma/client';

interface GroupedComments {
  [key: string]: Comment[];
}

const Collaboration = () => {
  ChartJS.register(...registerables);

  const DateEnd = new Date();
  const DateStart = new Date();
  DateStart.setMonth(DateStart.getMonth() - 1);

  const timeDiff = DateEnd.getTime() - DateStart.getTime();

  const { data: commentsData, isLoading: commentsIsLoading } = api.comment.getAll.useQuery();

  if (commentsIsLoading) {
    return '.....';
  }

  let interval;
  if (timeDiff < 33 * 24 * 60 * 60 * 1000) {
    // Menos de un mes (30 días)
    interval = 'day';
  } else if (timeDiff < 365 * 24 * 60 * 60 * 1000) {
    // Menos de un año (365 días)
    interval = 'week';
  } else {
    // Más de un año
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
        // Agrupar por día
        const isoString = currentDate.toISOString();
        if (isoString) {
          key = isoString.split('T')[0];
        }
      } else if (interval === 'week') {
        // Agrupar por semana
        const weekStart = new Date(currentDate);
        weekStart.setDate(currentDate.getDate() - currentDate.getDay()); // Inicio de la semana
        const isoString = weekStart.toISOString();
        if (isoString) {
          key = isoString.split('T')[0];
        }
      } else {
        // Agrupar por mes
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

  console.log(groupedComments);

  const labels = Object.keys(groupedComments);
  const dataValues = labels.map((label) => groupedComments[label]?.length || 0);

  const options = {
    responsive: true,
    scales: {
      y: {
        beginAtZero: true,
        precision: 0
      }
    }
  };
  const data = {
    labels: labels,
    datasets: [
      {
        label: `Commentarios por ${interval}`,
        data: dataValues,
        fill: true,
        backgroundColor: 'rgba(75,192,192,0.2)',
        borderColor: 'rgba(75,192,192,1)'
      },
      {
        label: "like", // El nombre de la nueva línea
        data: [0], // Los valores de la nueva línea
        fill: false, // Si quieres que el área bajo la línea se rellene o no
        backgroundColor: "rgba(255, 99, 132, 0.2)", // El color del fondo de la línea
        borderColor: "rgba(255, 99, 132, 1)" // El color del borde de la línea
      }
    ]
  };

  return (
    <div className="my-9">
      <h3>Colaboración</h3>
      <div className="mt-9 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-5">
        <CardGeneral counter={0} icon={true} tooltip="Ideas publicadas por un grupo de autores" title="Ideas grupales " />
        <CardGeneral counter={0} icon={false} title="Comentarios " />
        <CardGeneral
          counter={0}
          icon={true}
          info="de un total de 0"
          tooltip="Solo las contribuciones aceptadas por un autor contra el total (aceptadas, rechazadas y pendientes)"
          title="Contribuciones aceptadas "
        />
        <CardGeneral counter={0} icon={false} title="Ideas con contribuciones " />
        <CardGeneral counter={2} icon={false} title="Votos " />
      </div>
      <div className="mt-14">
        <Line options={options} data={data} />
      </div>
    </div>
  );
};

export default Collaboration;
