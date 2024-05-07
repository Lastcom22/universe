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
import { groupObjetsByInterval, type DataFormatItemIdea } from '@/utils/intervalDate/analyticDate';
import GeneralViewCSV from './BtnCSV';

type onlyIdea = {
  id: string;
  createdAt: Date;
  updatedAt: Date;
}
interface typeObjetsItems {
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
    data: dataIdea,
    isLoading,
    error
  } = api.ideas.getAllAnalytics.useQuery({
    gte: rawDateStar,
    lte: rawDateEnd
  });

  const ideass = dataIdea ? dataIdea : [];

  const { data: users } = api.users.allUser.useQuery({ gte: rawDateStar, lte: rawDateEnd });

  const { data: userActive, isLoading: userActiveLoading } = api.users.userActive.useQuery({ gte: rawDateStar, lte: rawDateEnd });

  const router = useRouter();
  if (error) {
    router.push('/notFound').catch((err) => console.error(err));
  }

  const dateStartWithTime = `${dateStart}T00:00:00`;
  const DateEnd = new Date(`${dateEnd}T23:59:59`);

  const DateStart = new Date(dateStartWithTime);

  if (isLoading || userActiveLoading || !userActive || !users) {
    return (
      <div className="flex justify-center">
        <CircularProgress />
      </div>
    );
  }

  //ideas

  const { ObjetsItems, dataFormat, interval }: { ObjetsItems: typeObjetsItems; dataFormat: DataFormatItemIdea[]; interval: string } =
    groupObjetsByInterval(ideass, DateStart, DateEnd) as {
      ObjetsItems: typeObjetsItems;
      dataFormat: DataFormatItemIdea[];
      interval: string;
    };

  const labels = Object.keys(ObjetsItems);

  const IdeasEvolved = dataFormat.filter((ideas) => ideas.status.LifeCycleGroup.order > 0);

  const IdeasFinalOrOutputStage = IdeasEvolved.filter((ideas) => ideas.status.LifeCycleGroup.order > 1);

  const IdeasStageFinal = IdeasFinalOrOutputStage.filter((ideas) => ideas.status.LifeCycleGroup.order === 2);

  const ideasToContest = dataFormat.filter((ideas) => ideas.ideaToContest.length > 0);

  const dataValues = labels.map((label) => ObjetsItems[label]?.length || 0);

  //user

  const { ObjetsItems: ObjetUser }: { ObjetsItems: typeObjetsItems; dataFormat: DataFormatItemIdea[]; interval: string } =
    groupObjetsByInterval(users, DateStart, DateEnd) as {
      ObjetsItems: typeObjetsItems;
      dataFormat: DataFormatItemIdea[];
      interval: string;
    };

  const labelUser = Object.keys(ObjetUser);
  const dataValuesUser = labelUser.map((label) => ObjetUser[label]?.length || 0);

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

  const totalIdeas = dataValues.reduce((acc, elem) => acc + elem, 0);

  const UserToIdeas = userActive?.filter((userToIdeas) => userToIdeas.ideas.length > 0);

  const withIdeas = UserToIdeas && userActive && (UserToIdeas?.length / userActive?.length) * 100;

  return (
    <div>
      <GeneralViewCSV
        startDate={new Date(rawDateStar!)}
        endDate={new Date(rawDateEnd!)}
        publishedIdeas={ideass}
        usersActive={userActive}
        userWithIdeas={UserToIdeas}
        ideasEvolved={IdeasEvolved}
        ideasInContest={ideasToContest}
        ideasInFinalStage={IdeasStageFinal}
      />
      <div className="mt-9 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
        <CardGeneral
          counter={totalIdeas}
          icon={false}
          url="/contest"
          link={totalIdeas === 0 ? t('linkContest') : undefined}
          textLink={totalIdeas === 0 ? t('newContest') : undefined}
          info={totalIdeas === 0 ? t('infoIdea') : `${((ideasToContest.length / dataFormat.length) * 100).toFixed(0)}${t('ideaToContest')}`}
          title={t('PublishedIdeas')}
        />
        <CardGeneral
          counter={userActive?.length ?? 0}
          tooltip={t('tooltipUser')}
          icon={true}
          info={`${isNaN(withIdeas ?? 0) ? '0' : withIdeas?.toFixed(0) || 0}${t('infoUser')}`}
          title={t('userActive')}
        />
        <CardGeneral
          counter={IdeasEvolved.length}
          link={IdeasEvolved.length === 0 ? '/' : undefined}
          url="/ideas"
          textLink={IdeasEvolved.length === 0 ? t('Ideas') : undefined}
          tooltip={t('tooltipIdea')}
          icon={true}
          info={
            IdeasEvolved.length === 0
              ? t('infoIdeaEvo')
              : `${((IdeasFinalOrOutputStage.length / IdeasEvolved.length) * 100).toFixed(0)}${t('ideaFinalOrOutputStage')}`
          }
          title={t('titleIdeas')}
        />
        <CardGeneral
          counter={IdeasStageFinal.length}
          link={IdeasStageFinal.length === 0 ? '/' : undefined}
          url="/ideas"
          textLink={IdeasStageFinal.length === 0 ? t('textLink') : undefined}
          tooltip={t('tooltip')}
          icon={true}
          info={
            IdeasStageFinal.length === 0 ? t('infoIdeaEvo') : `${((IdeasStageFinal.length / ideass.length) * 100).toFixed(0)}${t('FinalStage')}`
          }
          title={t('title4')}
        />
      </div>
      <Divider />
      <div className="my-16">
        <h4>{t('user')}</h4>
        {users.length <= 0 ? (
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
