/* eslint-disable @typescript-eslint/no-non-null-assertion */
/* eslint-disable @typescript-eslint/ban-ts-comment */
/* eslint-disable @typescript-eslint/no-unsafe-return */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-explicit-any */
import React from 'react';
import { CircularProgress, Divider } from '@mui/material';
import { useTranslations } from 'next-intl';
import CardGeneral from '@/components/ui-component/CardAnalyticsGeneral';
import { Chart as ChartJS, registerables } from 'chart.js';
import { Line } from 'react-chartjs-2';
import { api } from '@/utils/api';
import { useRouter } from 'next/router';
import Image from 'next/image';
import GeneralViewCSV from './BtnCSV';

type onlyIdea = {
  id: string;
  createdAt: Date;
  updatedAt: Date;
};
export interface typeObjetsItemsGeneral {
  [key: string]: onlyIdea[];
}

export type PropsAnalytic = {
  dateStart: string;
  dateEnd: string;
  rawDateStar?: string;
  rawDateEnd?: string;
};

const GeneralView = ({ dateStart, dateEnd, rawDateStar, rawDateEnd }: PropsAnalytic) => {
  const t = useTranslations('Analytics.generalView');

  const {
    data: dataAnalytics,
    isLoading,
    error
  } = api.analytics.getAllGeneral.useQuery({
    gte: rawDateStar,
    lte: rawDateEnd,
    dateEnd,
    dateStart
  });

  const { data: users } = api.users.allUserDataAnalyticsGeneral.useQuery({ gte: rawDateStar, lte: rawDateEnd, dateEnd, dateStart });

  const router = useRouter();
  if (error) {
    router.push('/notFound').catch((err) => console.error(err));
  }

  if (isLoading || !users || !dataAnalytics) {
    return (
      <div className="flex justify-center">
        <CircularProgress />
      </div>
    );
  }

  //ideas and userActive

  const {dataValues, ideasIncontest, interval, labels, totalIdeas, IdeasEvolved, IdeasFinalOrOutputStage, IdeasStageFinal, userActive, withIdeas, columnsCSV} = dataAnalytics;

  //user
  const { dataValuesUser, labelUser, userCount } = users;

  const userData = {
    labels: labelUser,
    datasets: [
      {
        label: `${t('userBy')} ${t(interval ?? 'years')}`,
        data: dataValuesUser,
        fill: true,
        backgroundColor: 'rgba(75,192,192,0.2)',
        borderColor: 'rgba(75,192,192,1)'
      }
    ]
  };

  const data = {
    labels: labels,
    datasets: [
      {
        label: `${t('Ideas')} ${t(interval ?? 'years')}`,
        data: dataValues,
        fill: true,
        backgroundColor: 'rgba(75,192,192,0.2)',
        borderColor: 'rgba(75,192,192,1)'
      }
    ]
  };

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



 

  return (
    <div>
     <GeneralViewCSV
        startDate={new Date(rawDateStar!)}
        endDate={new Date(rawDateEnd!)}
        columnsCSV={columnsCSV}
      />
      <div className="mt-9 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
        <CardGeneral
          counter={totalIdeas}
          icon={false}
          url="/contest"
          link={totalIdeas === 0 ? t('linkContest') : undefined}
          textLink={totalIdeas === 0 ? t('newContest') : undefined}
          info={totalIdeas === 0 ? t('infoIdea') : `${ideasIncontest}${t('ideaToContest')}`}
          title={t('PublishedIdeas')}
        />
        <CardGeneral
          counter={userActive ?? 0}
          tooltip={t('tooltipUser')}
          icon={true}
          info={`${isNaN(withIdeas ?? 0) ? '0' : withIdeas?.toFixed(0) || 0}${t('infoUser')}`}
          title={t('userActive')}
        />
        <CardGeneral
          counter={IdeasEvolved}
          link={IdeasEvolved === 0 ? '/' : undefined}
          url="/ideas"
          textLink={IdeasEvolved === 0 ? t('Ideas') : undefined}
          tooltip={t('tooltipIdea')}
          icon={true}
          info={
            IdeasEvolved === 0
              ? t('infoIdeaEvo')
              : `${((IdeasFinalOrOutputStage / IdeasEvolved) * 100).toFixed(0)}${t('ideaFinalOrOutputStage')}`
          }
          title={t('titleIdeas')}
        />
        <CardGeneral
          counter={IdeasStageFinal}
          link={IdeasStageFinal === 0 ? '/' : undefined}
          url="/ideas"
          textLink={IdeasStageFinal === 0 ? t('textLink') : undefined}
          tooltip={t('tooltip')}
          icon={true}
          info={
            IdeasStageFinal === 0
              ? t('infoIdeaEvo')
              : `${((IdeasStageFinal / totalIdeas) * 100).toFixed(0)}${t('FinalStage')}`
          }
          title={t('title4')}
        />
      </div>
      <Divider />
      <div className="my-16">
        <h4>{t('user')}</h4>
        {userCount <= 0 ? (
          <div className="w-full">
            <Image
              alt={'error'}
              src="/assets/images/AnalyticsNone.png"
              className="align-center m-auto mt-5 h-auto max-h-96 w-full text-center"
              width={500}
              height={500}
              sizes="100vw"
            />
          </div>
        ) : (
          <Line options={options} data={userData} />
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
              className="align-center m-auto mt-5 h-auto max-h-96 w-full text-center"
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
