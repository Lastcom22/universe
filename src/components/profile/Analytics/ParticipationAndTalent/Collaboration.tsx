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
import type { Comment } from '@prisma/client';
import { useTranslations } from 'next-intl';
import {type PropsAnalytic } from './TalentIndividual';
import { groupCommentsByInterval } from '@/utils/intervalDate/analyticDate';

interface GroupedComments {
  [key: string]: Comment[];
}

const Collaboration = ({ rawDateStar, rawDateEnd }: PropsAnalytic)  => {
  const t = useTranslations('Analytics.ParticipationAndTalentConten');

  const { data: ideasWithMultipleAuthors, isLoading: isLoadingIdeasWithMultipleAuthors } = api.ideas.getAutorsWithIdeas.useQuery({
    gte: rawDateStar,
    lte: rawDateEnd
  });

  const { data: ideasWithContributor, isLoading: isLoadingIdeasWithContributor } = api.ideas.getIdeasWithContributor.useQuery({
    gte: rawDateStar,
    lte: rawDateEnd
  });

  ChartJS.register(...registerables);

  const DateEnd = new Date();
  const DateStart = new Date();
  DateStart.setMonth(DateStart.getMonth() - 1);

  const { data: commentsData, isLoading: commentsIsLoading } = api.comment.getAllAnalytics.useQuery({
    gte: rawDateStar,
    lte: rawDateEnd
  });

  if (commentsIsLoading || !commentsData || isLoadingIdeasWithContributor) {
    return <>....</>;
  }

  const OnlyComments = commentsData.filter((comm)=> !comm.isContribution)

  const allOnlyContubutions = commentsData.filter((contri)=> contri.isContribution)

  const contributionAccept = allOnlyContubutions.filter((accept) => accept.accepted)


// @ts-ignore
const {groupedComments, dataFormat}: {groupedComments: GroupedComments,dataFormat: Comment[]} = groupCommentsByInterval(OnlyComments, DateStart, DateEnd);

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
        label: `Commentarios por `,
        data: dataValues,
        fill: true,
        backgroundColor: 'rgba(75,192,192,0.2)',
        borderColor: 'rgba(75,192,192,1)'
      },
      {
        label: "like", 
        data: [0], 
        fill: false, 
        backgroundColor: "rgba(255, 99, 132, 0.2)",
        borderColor: "rgba(255, 99, 132, 1)" 
      }
    ]
  };

  if(isLoadingIdeasWithMultipleAuthors){
    <>....</>
  }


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
        <CardGeneral counter={2} icon={false} title={t('titleCard7')} />
      </div>
      <div className="mt-14">
        <Line options={options} data={data} />
      </div>
    </div>
  );
};

export default Collaboration;
