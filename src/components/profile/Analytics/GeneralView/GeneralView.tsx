/* eslint-disable @typescript-eslint/no-unsafe-return */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-explicit-any */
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

export type PropsAnalytic = {
  dateStart: string;
  dateEnd: string;
  rawDateStar?: string;
  rawDateEnd?: string;
};

const GeneralView = ({ dateStart, dateEnd, rawDateStar, rawDateEnd }: PropsAnalytic) => {
  const t = useTranslations('Analytics.generalView');

  const { data: ideasData, isLoading, error } = api.ideas.getAll.useQuery();

  const {data: userActive, isLoading: userActiveLoading} = api.users.userActive.useQuery({gte: rawDateStar, lte: rawDateEnd });

  const [ideass, total] = isLoading ? [[], 0] : ideasData ?? [[], 0];
  const router = useRouter();
  if (error) {
    router.push('/notFound').catch((err) => console.error(err));
  }


  const DateEnd = new Date(dateEnd);

  const dateStartWithTime = `${dateStart}T00:00:00`;
  const DateStart = new Date(dateStartWithTime);

  if (isLoading || userActiveLoading) {
    return <>.....</>;
  }


  const {groupedComments, dataFormat} = groupCommentsByInterval(ideass, DateStart, DateEnd);

  const labels = Object.keys(groupedComments);

  const dataIdeasTotal = labels.map((label) => {
    if (groupedComments[label]) {
      return groupedComments[label];
    } else {
      return null;
    }
  });

  console.log(dataFormat)

  const dataValuesFiltered = dataIdeasTotal.filter((value) => value && value.length > 0);


  const ideaEvolved = dataValuesFiltered.map((ideaEvo: any) => {
    if (ideaEvo && ideaEvo.length > 0 && ideaEvo[0]?.status.LifeCycleGroup.order > 0) {
      return ideaEvo[0]?.status.LifeCycleGroup;
    }
    return undefined;
  }).filter((LifeCycleGroup) => LifeCycleGroup !== undefined);

  const ideaFinalOrOutputStage = ideaEvolved.filter((stateGroup)=> stateGroup.order > 1)

  const ideasFinalStage = ideaEvolved.filter((stateGroup)=> stateGroup.order === 2)

  const ideaToContest = dataValuesFiltered
    .filter((ideas: any) => {
      if (ideas && ideas.length > 0 && ideas[0]?.ideaToContest && ideas[0].ideaToContest.length > 0) {
        return ideas[0].ideaToContest[0]?.contestId;
      }
      return undefined;
    })
    .filter((contestId) => contestId !== undefined);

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

  const totalIdeas = dataValues.reduce((acc, elem) => acc + elem);

  const UserToIdeas = userActive?.filter((userToIdeas)=> userToIdeas.ideas.length > 0)

  const withIdeas = UserToIdeas && userActive && ((UserToIdeas?.length / userActive?.length) * 100);

  return (
    <div>
      <div className="mt-9 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
        <CardGeneral
          counter={totalIdeas}
          icon={false}
          url="/contest"
          link={totalIdeas === 0 ? t('linkContest') : undefined}
          textLink={totalIdeas === 0 ? t('newContest') : undefined}
          info={totalIdeas === 0 ? t('infoIdea') : `${((ideaToContest.length / totalIdeas) * 100).toFixed(1)}${t('ideaToContest')}`}
          title={t('PublishedIdeas')}
        />
        <CardGeneral counter={userActive?.length ?? 0} tooltip={t('tooltipUser')} icon={true} info={`${isNaN(withIdeas ?? 0) ? '0' : withIdeas || 0}${t('infoUser')}`} title={t('userActive')} />
        <CardGeneral
          counter={ideaEvolved.length}
          link={ideaEvolved.length === 0 ? '/': undefined}
          url='/ideas'
          textLink={ideaEvolved.length === 0 ? t('Ideas'): undefined}
          tooltip={t('tooltipIdea')}
          icon={true}
          info={ideaEvolved.length === 0 ? t('infoIdeaEvo'): `${((ideaFinalOrOutputStage.length / ideaEvolved.length) * 100).toFixed(1)}${t('ideaFinalOrOutputStage')}`}
          title={t('titleIdeas')}
        />
        <CardGeneral
          counter={ideasFinalStage.length}
          link={ideasFinalStage.length === 0 ? '/': undefined}
          url='/ideas'
          textLink={ideasFinalStage.length === 0 ? t('textLink'): undefined}
          tooltip={t('tooltip')}
          icon={true}
          info={ideasFinalStage.length === 0 ? t('infoIdeaEvo'): `${((ideasFinalStage.length / total) * 100).toFixed(1)}${t('FinalStage')}`}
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
