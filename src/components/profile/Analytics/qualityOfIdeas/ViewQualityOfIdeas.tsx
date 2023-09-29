/* eslint-disable @typescript-eslint/no-unsafe-argument */
/* eslint-disable @typescript-eslint/ban-ts-comment */
/* eslint-disable @typescript-eslint/restrict-template-expressions */
/* eslint-disable @typescript-eslint/no-unsafe-call */
/* eslint-disable prefer-const */
/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable @typescript-eslint/restrict-plus-operands */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
import { Chart as ChartJS, registerables } from 'chart.js';
import { Bubble, Doughnut, Line } from 'react-chartjs-2';
import TechnicalEvaluation from './TechnicalEvaluation';
import { Divider } from '@mui/material';
import SectionTags from './SectionTags';
import { api } from '@/utils/api';
import type { Comment } from '@prisma/client';

interface GroupedComments {
  [key: string]: Comment[];
}


const QualityOfIdeas = () => {
  ChartJS.register(...registerables);

  const optionDonnut = {
    cutout: '92%',
    plugins: {
      legend: {
        display: false
      }
    }
  };
  const dataDonut = {
    labels: ['users', 'none'],
    datasets: [
      {
        data: [3, 9],
        backgroundColor: ['rgb(231,87,44)', 'rgb(204,204,204)'],
        borderWidth: 2
      }
    ]
  };

  const centerTextPlugin = {
    id: 'centerText',
    beforeDraw: (chart: { data: any; width: any; height: any; ctx: any }) => {
      const totalUser = chart.data.datasets[0].data[0] + chart.data.datasets[0].data[1];
      const percentage = (chart.data.datasets[0].data[0] / totalUser) * 100;
      const width = chart.width;
      const height = chart.height;
      const ctx = chart.ctx;
      ctx.restore();
      const fontSizeBig = (height / 140).toFixed(2);
      ctx.font = fontSizeBig + 'em sans-serif';
      ctx.textBaseline = 'middle';
      const textBig = `${percentage}%`;
      const textXBig = Math.round((width - ctx.measureText(textBig).width) / 2);
      const textYBig = height / 2 - 20;
      ctx.fillText(textBig, textXBig, textYBig);
      const fontSizeSmall = (height / 270).toFixed(2);
      ctx.font = fontSizeSmall + 'em sans-serif';
      const textSmall = `${chart.data.datasets[0].data[0]}/${totalUser}`;
      const textXSmall = Math.round((width - ctx.measureText(textSmall).width) / 2);
      const textYSmall = height / 2 + 30;
      ctx.fillText(textSmall, textXSmall, textYSmall);
      ctx.save();
    }
  };

  const data = {
    datasets: [
      {
        label: 'Producto A',
        data: [
          {
            x: 10, // costo bajo
            y: 20, // duración media
            r: 15 // tamaño de la burbuja
          }
        ],
        backgroundColor: 'rgba(255, 99, 132, 0.2)',
        borderColor: 'rgba(255, 99, 132, 1)'
      },
      {
        label: 'Producto B',
        data: [
          {
            x: 40, // costo medio
            y: 40, // duración alta
            r: 10 // tamaño de la burbuja
          }
        ],
        backgroundColor: 'rgba(54, 162, 235, 0.2)',
        borderColor: 'rgba(54, 162, 235, 1)'
      },
      {
        label: 'Producto C',
        data: [
          {
            x: 50, // costo alto
            y: 10, // duración baja
            r: 20 // tamaño de la burbuja
          }
        ],
        backgroundColor: 'rgba(75, 192, 192, 0.2)',
        borderColor: 'rgba(75, 192, 192, 1)'
      }
    ]
  };

  // Definir las opciones del gráfico
  //   const options = {
  //     responsive: true,
  //     scales: {
  //       x: {
  //         title: {
  //           display: true,
  //           text: 'Costo'
  //         },
  //         ticks: {
  //           callback: function (value: number) {
  //             // Etiquetar el eje x con bajo, medio y alto según el valor
  //             if (value <= 20) return 'Bajo';
  //             if (value <= 40) return 'Medio';
  //             return 'Alto';
  //           },
  //           autoSkip: true, // Omitir las etiquetas que no se quieren mostrar
  //           maxTicksLimit: 3, // Limitar el número de etiquetas a tres
  //           min: 0, // Establecer el valor mínimo del eje x a cero
  //           max: 60 // Establecer el valor máximo del eje x a sesenta
  //         }
  //       },
  //       y: {
  //         title: {
  //           display: true,
  //           text: 'Duración'
  //         },
  //         ticks: {
  //           callback: function (value: number) {
  //             // Etiquetar el eje y con bajo, medio y alto según el valor
  //             if (value <= 20) return 'Baja';
  //             if (value <= 40) return 'Media';
  //             return 'Alta';
  //           }
  //         }
  //       }
  //     },
  //     plugins: {
  //       legend: {
  //         position: 'left' // Posicionar la leyenda a la izquierda del gráfico
  //       }
  //     }
  //   };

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

  console.log(groupedComments);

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
        backgroundColor: "rgba(255, 99, 132, 0.2)",
        borderColor: "rgba(255, 99, 132, 1)" 
      }
    ]
  };

  return (
    <div>
      <div className="mt-9">
        <h3>Evaluación de viabilidad</h3>
        <div className="my-14">
          <Bubble data={data} />
        </div>
        <div className="my-9">
          <h3>Evaluación técnica</h3>
          <h5>A continuación el total de ideas evaluadas, por etapas, su puntuación media y distribución de puntos.</h5>
          <div className="mt-9 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
            <div>
              <TechnicalEvaluation
                chartData={{
                  labels: [0, 10, 20, 30, 40, 50, 60, 70, 80, 90, 100],
                  Tdata: [0, 2, 0, 0, 0, 0, 0, 1, 0, 1, 1]
                }}
                chartTexts={{
                  title: 'Ideas evaluadas',
                  current: 9,
                  total: 'de 33',
                  percent: 'equivale al 12%',
                  average: 'Puntuación media: 74 / 100'
                }}
              />
            </div>
            <div>
              <TechnicalEvaluation
                chartData={{
                  labels: [0, 10, 20, 30, 40, 50, 60, 70, 80, 90, 100],
                  Tdata: [0, 2, 0, 0, 0, 0, 0, 1, 0, 1, 1]
                }}
                chartTexts={{
                  title: 'Ideas evaluadas',
                  current: 9,
                  total: 'de 33',
                  percent: 'equivale al 12%',
                  average: 'Puntuación media: 74 / 100'
                }}
              />
            </div>
            <div>
              <TechnicalEvaluation
                chartData={{
                  labels: [0, 10, 20, 30, 40, 50, 60, 70, 80, 90, 100],
                  Tdata: [0, 2, 0, 0, 0, 0, 0, 1, 0, 1, 1]
                }}
                chartTexts={{
                  title: 'Ideas evaluadas',
                  current: 9,
                  total: 'de 33',
                  percent: 'equivale al 12%',
                  average: 'Puntuación media: 74 / 100'
                }}
              />
            </div>
            <div>
              <TechnicalEvaluation
                chartData={{
                  labels: [0, 10, 20, 30, 40, 50, 60, 70, 80, 90, 100],
                  Tdata: [0, 2, 0, 0, 0, 0, 0, 1, 0, 1, 1]
                }}
                chartTexts={{
                  title: 'Ideas evaluadas',
                  current: 9,
                  total: 'de 33',
                  percent: 'equivale al 12%',
                  average: 'Puntuación media: 74 / 100'
                }}
              />
            </div>
          </div>
        </div>
      </div>
      <Divider />
      <div className="my-9">
        <div className="my-5 grid grid-cols-1 gap-5 md:grid-cols-2">
          <div className="rounded-lg border border-gray-300 p-16">
            <Doughnut options={optionDonnut} data={dataDonut} plugins={[centerTextPlugin]} />
            <h4 className="my-3 text-center text-gray-500">Ideas con adjuntos</h4>
          </div>
          <div className="rounded-lg border border-gray-300 p-16">
            <Doughnut options={optionDonnut} data={dataDonut} plugins={[centerTextPlugin]} />
            <h4 className="my-3 text-center text-gray-500">Ideas no repetidas</h4>
          </div>
        </div>
      </div>

      <div className="my-16">
        <div className="mt-9 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          <div>
            <SectionTags
              title="Tags más utilizados"
              type='idea'
              TooltipTex='Los mas repetidos'
              chipData={[
                { label: 'RR', count: 6 },
                { label: 'Saludo', count: 6 },
                { label: 'RRHH', count: 6 },
                { label: 'Saludo', count: 6 },
                { label: 'RRHH', count: 6 },
                { label: 'Saludo', count: 6 }
              ]}
            />
          </div>
          <div>
            <SectionTags
              title="Tags más valorados "
              type='Votos'
              TooltipTex='Los que acumulan más votos en las ideas en las que aparecen'
              chipData={[
                { label: 'RR', count: 6 },
                { label: 'Saludo', count: 6 },
                { label: 'RRHH', count: 6 },
                { label: 'Saludo', count: 6 },
                { label: 'RRHH', count: 6 },
                { label: 'Saludo', count: 6 }
              ]}
            />
          </div>
          <div>
            <SectionTags
              title="Tags más debatidos"
              type='Comentarios'
              TooltipTex='Los que acumulan más comentarios en las ideas en las que aparecen'
              chipData={[
                { label: 'RR', count: 6 },
                { label: 'Saludo', count: 6 },
                { label: 'RRHH', count: 4 },
                { label: 'Saludo', count: 6 },
                { label: 'RRHH', count: 7 },
                { label: 'Saludo', count: 6 }
              ]}
            />
          </div>
        </div>
      </div>
      <Divider />
      <div className='mt-9'>
        <h3>Retorno de la inversión (€)</h3>
      <Line options={optionsRoi} data={dataRoi} />
      </div>
    </div>
  );
};

export default QualityOfIdeas;
