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

type Comment = {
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

interface GroupedComments {
  [key: string]: Comment[];
}

const Collaboration = ({ dateStart, dateEnd, rawDateStar, rawDateEnd }: PropsAnalytic) => {
  const t = useTranslations('Analytics.ParticipationAndTalentConten');

  const { data: historicVoted, isLoading: isLoadingVoted } = api.historicVoted.getAll.useQuery({
    gte: rawDateStar,
    lte: rawDateEnd
  });

  const { data: ideasWithMultipleAuthors, isLoading: isLoadingIdeasWithMultipleAuthors } = api.ideas.getAutorsWithIdeas.useQuery({
    gte: rawDateStar,
    lte: rawDateEnd
  });

  const { data: ideasWithContributor, isLoading: isLoadingIdeasWithContributor } = api.ideas.getIdeasWithContributor.useQuery({
    gte: rawDateStar,
    lte: rawDateEnd
  });

  ChartJS.register(...registerables);

  const dateStartWithTime = `${dateStart}T00:00:00`;
  const DateEnd = new Date(`${dateEnd}T23:59:59`);

  const DateStart = new Date(dateStartWithTime);

  const { data: commentsData, isLoading: commentsIsLoading } = api.comment.getAllAnalytics.useQuery({
    gte: rawDateStar,
    lte: rawDateEnd
  });

  if (commentsIsLoading || !commentsData || isLoadingIdeasWithContributor || isLoadingVoted || !historicVoted) {
    return (
      <div className="flex justify-center">
        <CircularProgress />
      </div>
    );
  }

  const OnlyComments = commentsData.filter((comm) => !comm.isContribution);

  const allOnlyContubutions = commentsData.filter((contri) => contri.isContribution);

  const contributionAccept = allOnlyContubutions.filter((accept) => accept.accepted);

  const { ObjetsItems, dataFormat, interval }: { ObjetsItems: GroupedComments; dataFormat: Comment[]; interval: string } =
    groupObjetsByInterval(OnlyComments, DateStart, DateEnd) as { ObjetsItems: GroupedComments; dataFormat: Comment[]; interval: string };

  const { ObjetsItems: VotedData }: { ObjetsItems: GroupedComments } = groupObjetsByInterval(historicVoted, DateStart, DateEnd) as {
    ObjetsItems: GroupedComments;
  };

  const labelsVoted = Object.keys(VotedData);

  const labels = Object.keys(ObjetsItems);
  const dataValues = labels.map((label) => ObjetsItems[label]?.length || 0);

  const dataValuesVoted = labelsVoted.map((label) => VotedData[label]?.length || 0);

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

  if (isLoadingIdeasWithMultipleAuthors) {
    <>....</>;
  }

  const commentsEmpty = dataValues?.every((value) => value === 0);
  const votedEmpty = dataValuesVoted?.every((value) => value === 0);

  return (
    <div className="my-9">
      <h3>{t('titleCollaboration')}</h3>
      <div className="mt-9 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-5">
        <CardGeneral counter={ideasWithMultipleAuthors?.length ?? 0} icon={true} tooltip={t('tooltipCard3')} title={t('titleCard3')} />
        <CardGeneral counter={dataFormat.length} icon={false} title={t('titlecard4')} />
        <CardGeneral
          counter={contributionAccept.length}
          icon={true}
          info={`${t('infocard5')}${allOnlyContubutions.length}`}
          tooltip={t('tooltipCard5')}
          title={t('titlecard5')}
        />
        <CardGeneral counter={ideasWithContributor?.length ?? 0} icon={false} title={t('titleCard6')} />
        <CardGeneral counter={historicVoted.length ?? 0} icon={false} title={t('titleCard7')} />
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
            <Line options={options} data={data} />
          </>
        )}
      </div>
    </div>
  );
};

export default Collaboration;
