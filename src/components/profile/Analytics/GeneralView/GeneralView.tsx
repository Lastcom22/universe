import React from 'react';
import { Divider } from '@mui/material';
import { useTranslations } from 'next-intl';
import CardGeneral from '@/components/ui-component/CardAnalyticsGeneral';
import { Chart as ChartJS, registerables } from 'chart.js';
import { Line } from 'react-chartjs-2';
import { api } from '@/utils/api';
import { useRouter } from 'next/router';
import Image from 'next/image';
import { groupCommentsByInterval } from '@/utils/intervalDate/analyticDate';

type Props = {
  dateStart: string;
  dateEnd: string;

};

const GeneralView = ({dateStart, dateEnd}: Props) => {
  const t = useTranslations('Analytics.generalView');

  const { data: ideasData, isLoading, error } = api.ideas.getAll.useQuery();

  const [ideass] = isLoading ? [[], 0] : ideasData ?? [[], 0];
  const router = useRouter();
  if (error) {
    router.push('/notFound').catch((err) => console.error(err));
  }


  const DateEnd = new Date(dateEnd);


  const dateStartWithTime = `${dateStart}T00:00:00`;
  const DateStart = new Date(dateStartWithTime);

  const timeDiff = DateEnd.getTime() - DateStart.getTime();

  if (isLoading) {
    return <>.....</>;
  }

  let interval;
  if (timeDiff < 33 * 24 * 60 * 60 * 1000) {
    interval = 'day';
  } else if (timeDiff < 365 * 24 * 60 * 60 * 1000) {
    interval = 'week';
  } else {
    interval = 'month';
  }


  const groupedComments = groupCommentsByInterval(ideass, interval, DateStart, DateEnd);



  const labels = Object.keys(groupedComments);

  const dataIdeasTotal = labels.map((label) => {
    if (groupedComments[label]) {
      return groupedComments[label];
    }else {
      return null
    }
  });

  const dataValuesFiltered = dataIdeasTotal.filter(value => value && value.length > 0);

  console.log(dataValuesFiltered)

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
        label: t('Ideas'),
        data: dataValues,
        fill: true,
        backgroundColor: 'rgba(75,192,192,0.2)',
        borderColor: 'rgba(75,192,192,1)'
      }
    ]
  };

  const totalIdeas = dataValues.reduce((acc, elem)=> acc + elem)

  return (
    <div>
      <div className="mt-9 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
        <CardGeneral
          counter={totalIdeas}
          icon={false}
          link={t('linkContest')}
          textLink={t('newContest')}
          info={t('infoIdea')}
          title={t('PublishedIdeas')}
        />
        <CardGeneral
          counter={0}
          tooltip={t('tooltipUser')}
          icon={true}
          info={t('infoUser')}
          title={t('userActive')}
        />
        <CardGeneral
          counter={0}
          link="/"
          textLink={t('Ideas')}
          tooltip={t('tooltipIdea')}
          icon={true}
          info={t('infoIdeaEvo')}
          title={t('titleIdeas')}
        />
        <CardGeneral
          counter={0}
          link="/"
          textLink={t('textLink')}
          tooltip={t('tooltip')}
          icon={true}
          info={t('infoIdeaEvo')}
          title={t('title4')}
        />
      </div>
      <Divider />
      <div className="my-16">
        <h4>{t('user')}</h4>
        {true ? (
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
        <h4>{t('Ideas')}</h4>
        {totalIdeas === 0 ? (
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
