import React from 'react';
import { Divider } from '@mui/material';
import type { User } from '@prisma/client';
import CardGeneral from '@/components/ui-component/CardAnalyticsGeneral';
import { Chart as ChartJS, registerables } from 'chart.js';
import { Line } from 'react-chartjs-2';
import { api } from '@/utils/api';
import { useRouter } from 'next/router';
import Image from 'next/image';

const GeneralView = () => {
  const { data: usersData, isLoading, error } = api.users.getAll.useQuery();

  const [userss] = isLoading ? [[], 0] : usersData ?? [[], 0];
  const router = useRouter();
  if (error) {
    router.push('/notFound').catch((err) => console.error(err));
  }

  const today = new Date();
  const lastMonth = new Date();
  lastMonth.setMonth(lastMonth.getMonth() - 1);

  const getDaysBetweenDates = (startDate: Date, endDate: Date) => {
    const days = [];
    while (startDate <= endDate) {
      days.push(new Date(startDate));
      startDate.setDate(startDate.getDate() + 1);
    }
    return days;
  };

  const lastMonthDays = getDaysBetweenDates(lastMonth, today);

  const countUsersByDay = (users: User[], day: string) => {
    const dayStart = new Date(day);
    dayStart.setHours(0, 0, 0, 0);
    const dayEnd = new Date(day);
    dayEnd.setHours(23, 59, 59, 999);
    return users.filter((user) => {
      const userDate = new Date(user.createdAt);
      return userDate >= dayStart && userDate <= dayEnd;
    }).length;
  };

  const userDataByDay = lastMonthDays.map((day) => {
    const formattedDay = day.toISOString().split('T')[0];
    return countUsersByDay(userss, formattedDay || '');
  });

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
    labels: lastMonthDays.map((day) => day.toLocaleDateString()),
    datasets: [
      {
        label: 'Usuarios',
        data: userDataByDay,
        fill: true,
        backgroundColor: 'rgba(75,192,192,0.2)',
        borderColor: 'rgba(75,192,192,1)'
      }
    ]
  };

  const allZeroes = userDataByDay.every((value) => value === 0);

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
