/* eslint-disable @typescript-eslint/no-unused-vars */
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
import { useTranslations } from 'next-intl';
import { groupObjetsByInterval } from '@/utils/intervalDate/analyticDate';
import { type PropsAnalytic } from '../GeneralView/GeneralView';
import { CircularProgress } from '@mui/material';
import Image from 'next/image';

export type CommentAnalytics = {
  id: string;
  createdAt: Date;
  isContribution: boolean;
  accepted: boolean;
  idea: {
    id: string;
  };
  user: {
    id: string;
  };
};

export interface GroupedComments {
  [key: string]: Comment[];
}

const Collaboration = ({ dateStart, dateEnd, rawDateStar, rawDateEnd }: PropsAnalytic) => {
  const t = useTranslations('Analytics.ParticipationAndTalentConten');

  const { data, isLoading } = api.analytics.getAllCollaboration.useQuery({
    gte: rawDateStar,
    lte: rawDateEnd,
    dateEnd,
    dateStart
  });

  ChartJS.register(...registerables);

  if (isLoading || !data) {
    return (
      <div className="flex justify-center">
        <CircularProgress />
      </div>
    );
  }

  const {
    ideasWithContributor,
    ideasWithMultipleAuthors,
    labels,
    dataValues,
    dataValuesVoted,
    interval,
    allOnlyContubutions,
    contributionAccept,
    dataFormat,
    historicVoted
  } = data;

  const options = {
    responsive: true,
    scales: {
      y: {
        beginAtZero: true,
        precision: 0
      }
    }
  };
  const dataChart = {
    labels: labels,
    datasets: [
      {
        label: `${t('commentsByTime')} ${t(interval ?? 'years')}`,
        data: dataValues,
        fill: true,
        backgroundColor: 'rgba(75,192,192,0.2)',
        borderColor: 'rgba(75,192,192,1)'
      },
      {
        label: `${t('likesByTime')} ${t(interval ?? 'years')}`,
        data: dataValuesVoted,
        fill: false,
        backgroundColor: 'rgba(255, 99, 132, 0.2)',
        borderColor: 'rgba(255, 99, 132, 1)'
      }
    ]
  };

  const commentsEmpty = dataValues?.every((value) => value === 0);
  const votedEmpty = dataValuesVoted?.every((value) => value === 0);

  return (
    <div className="my-9">
      <h3>{t('titleCollaboration')}</h3>
      <div className="mt-9 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-5">
        <CardGeneral counter={ideasWithMultipleAuthors ?? 0} icon={true} tooltip={t('tooltipCard3')} title={t('titleCard3')} />
        <CardGeneral counter={dataFormat} icon={false} title={t('titlecard4')} />
        <CardGeneral
          counter={contributionAccept}
          icon={true}
          info={`${t('infocard5')}${allOnlyContubutions}`}
          tooltip={t('tooltipCard5')}
          title={t('titlecard5')}
        />
        <CardGeneral counter={ideasWithContributor ?? 0} icon={false} title={t('titleCard6')} />
        <CardGeneral counter={historicVoted ?? 0} icon={false} title={t('titleCard7')} />
      </div>
      <div className="mt-14">
        {commentsEmpty && votedEmpty ? (
          <>
            <Image
              alt={'error'}
              src="/assets/images/AnalyticsNone.png"
              className="align-center m-auto mt-5 h-auto max-h-96 w-full  border text-center"
              width={0}
              height={0}
              sizes="100vw"
            />
          </>
        ) : (
          <>
            <Line options={options} data={dataChart} />
          </>
        )}
      </div>
    </div>
  );
};

export default Collaboration;
