import React from 'react';
import { Divider } from '@mui/material';
import type { User } from '@prisma/client';
import CardGeneral from '@/components/ui-component/CardAnalyticsGeneral';
import { Chart as ChartJS, registerables } from 'chart.js';
import { Line } from 'react-chartjs-2';
import { api } from '@/utils/api';
import { useRouter } from 'next/router';
import Image from 'next/image';

type Props = {
  dateStart: string ;
  dateEnd: string;

};

interface GroupedComments {
  [key: string]: User[];
}


const GeneralView = ({dateStart, dateEnd}: Props) => {
  const { data: usersData, isLoading, error } = api.users.getAll.useQuery();

  const [userss] = isLoading ? [[], 0] : usersData ?? [[], 0];
  const router = useRouter();
  if (error) {
    router.push('/notFound').catch((err) => console.error(err));
  }


  const DateEnd = new Date(dateEnd);


  const dateStartWithTime = `${dateStart}T00:00:00`;
  const DateStart = new Date(dateStartWithTime);
  const prueva = new Date(dateStart)



  console.log(DateStart)
  console.log(dateStart)

  const timeDiff = DateEnd.getTime() - DateStart.getTime();

  const pruere = prueva.getTime() -  DateStart.getTime();

  console.log({timeDiff, pruere})

  if (isLoading) {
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

  function groupCommentsByInterval(userss: User[], interval: string) {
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
    userss.forEach((user) => {
      const create = new Date(user.createdAt);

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
        groupedComments[key]?.push(user);
      }
    });

    return groupedComments;
  }

  const groupedComments = groupCommentsByInterval(userss, interval);

  console.log(groupedComments);

  const labels = Object.keys(groupedComments);
  const dataValues = labels.map((label) => groupedComments[label]?.length || 0);

  ChartJS.register(...registerables);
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
        label: 'Usuarios',
        data: dataValues,
        fill: true,
        backgroundColor: 'rgba(75,192,192,0.2)',
        borderColor: 'rgba(75,192,192,1)'
      }
    ]
  };

  const allZeroes = dataValues.every((value) => value === 0);

  return (
    <div>
      <div className="mt-9 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
        <CardGeneral
          counter={0}
          icon={false}
          link="contest"
          textLink="un nuevo concurso"
          info="Puedes motivar a los usuarios a participar publicando "
          title="Ideas publicadas "
        />
        <CardGeneral
          counter={0}
          tooltip="Han tenido algún tipo de actividad en el perido seleccionado"
          icon={true}
          info="0% han compartido ideas "
          title="Usuarios activos "
        />
        <CardGeneral
          counter={0}
          link="/"
          textLink="ideas"
          tooltip="En etapas del embudo de innovación que no sea la inicial"
          icon={true}
          info="Puedes revisar algunas "
          title="Ideas evolucionadas "
        />
        <CardGeneral
          counter={0}
          link="/"
          textLink="ideas"
          tooltip="Estas son las que están planificadas o implantadas"
          icon={true}
          info="Puedes revisar algunas "
          title="Ideas en etapa final "
        />
      </div>
      <Divider />
      <div className="my-16">
        <h4>Usuarios</h4>
        {allZeroes ? (
          <div className="w-full">
            <Image
              alt={'error'}
              src="/assets/images/AnalyticsNone.png"
              className="align-center m-auto mt-5 h-auto max-h-96 w-full  border text-center"
              width={0}
              height={0}
              sizes="100vw"
            />
          </div>
        ) : (
          <Line options={options} data={data} />
        )}
      </div>
      <Divider />
      <div className="my-16">
        <h4>Ideas</h4>
        {allZeroes ? (
          <div className="w-full">
            <Image
              alt={'error'}
              src="/assets/images/AnalyticsNone.png"
              className="align-center m-auto mt-5 h-auto max-h-96 w-full  border text-center"
              width={0}
              height={0}
              sizes="100vw"
            />
          </div>
        ) : (
          <Line options={options} data={data} />
        )}
      </div>
    </div>
  );
};

export default GeneralView;
