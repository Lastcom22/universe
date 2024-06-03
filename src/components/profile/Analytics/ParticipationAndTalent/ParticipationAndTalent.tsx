/* eslint-disable @typescript-eslint/no-non-null-assertion */
import React from 'react';
import { CircularProgress, Divider } from '@mui/material';
import CardGeneral from '@/components/ui-component/CardAnalyticsGeneral';
import { Chart as ChartJS, registerables } from 'chart.js';
import { Doughnut } from 'react-chartjs-2';
import TalentIndividual from './TalentIndividual';
import Collaboration from './Collaboration';
import { useTranslations } from 'next-intl';
import { api } from '@/utils/api';
import { type PropsAnalytic } from '../GeneralView/GeneralView';
import Image from 'next/image';
import { centerTextPlugin } from '@/utils/pluginsChartjs/pluginDoughnut';
import ParticipationAndTalentCSV from './BtnCSV';

const ParticipationAndTalent = ({ dateStart, dateEnd, rawDateStar, rawDateEnd }: PropsAnalytic) => {
  const t = useTranslations('Analytics.ParticipationAndTalentConten');
  const { data, isLoading } = api.analytics.getAllParticipationAndTalent.useQuery({ gte: rawDateStar, lte: rawDateEnd });

  ChartJS.register(...registerables);

  const optionDonnut = {
    cutout: '92%',
    plugins: {
      legend: {
        display: false
      }
    }
  };

  if (isLoading || !data) {
    return (
      <div className="flex justify-center">
        <CircularProgress />
      </div>
    );
  }

  const {
    subtractionUser,
    totalOnlyRead,
    subtractionUserCommentAnVote,
    totalOnlyCommentAnVote,
    UserToIdeas,
    userActive,
    confirmedUser,
    userRegister,
    withIdeas,
    dataCSV
  } = data;

  const dataDonutReadOnly = {
    labels: [t('users'), t('rest')],
    datasets: [
      {
        data: [totalOnlyRead, subtractionUser],
        backgroundColor: ['rgb(231,87,44)', 'rgb(204,204,204)'],
        borderWidth: 2
      }
    ]
  };

  const dataDonutCommentOrVote = {
    labels: [t('users'), t('rest')],
    datasets: [
      {
        data: [totalOnlyCommentAnVote, subtractionUserCommentAnVote],
        backgroundColor: ['rgb(231,87,44)', 'rgb(204,204,204)'],
        borderWidth: 2
      }
    ]
  };

  const dataDonutWithIdeas = {
    labels: [t('users'), t('rest')],
    datasets: [
      {
        data: [UserToIdeas, userActive - UserToIdeas],
        backgroundColor: ['rgb(231,87,44)', 'rgb(204,204,204)'],
        borderWidth: 2
      }
    ]
  };

  return (
    <div>
      <ParticipationAndTalentCSV startDate={new Date(rawDateStar!)} endDate={new Date(rawDateEnd!)} dataCSV={dataCSV} />
      <div className="my-9 grid grid-cols-1 gap-4 md:grid-cols-1 lg:grid-cols-2">
        <CardGeneral
          counter={userActive ?? 0}
          tooltip={t('tooltiCard1')}
          icon={true}
          info={`${isNaN(withIdeas ?? 0) ? '0' : withIdeas.toFixed(0) || 0}${t('infoCard1')}`}
          title={t('titleCard1')}
        />
        <CardGeneral
          counter={userRegister ?? 0}
          info={userRegister > 0 ? `${((confirmedUser / userRegister) * 100).toFixed(0)}${t('userConfirmad')}` : t('infoCard2')}
          url="/contests"
          link={userRegister === 0 ? '/' : undefined}
          textLink={userRegister === 0 ? t('textCrad2') : undefined}
          title={t('titleCard2')}
        />
      </div>

      <Divider />
      <h3 className="mt-9">{t('Engagement')}</h3>
      {userActive <= 0 ? (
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
          <div className="my-5 grid grid-cols-1 gap-5 md:grid-cols-3">
            <div className="rounded-lg border border-gray-300 p-9">
              <Doughnut options={optionDonnut} data={dataDonutReadOnly} plugins={[centerTextPlugin]} />
              <h4 className="my-3 text-center text-gray-500">{t('UserEngagement')}</h4>
            </div>

            <div className="rounded-lg border border-gray-300 p-9">
              <Doughnut options={optionDonnut} data={dataDonutCommentOrVote} plugins={[centerTextPlugin]} />
              <h4 className="my-3 text-center text-gray-500">{t('donnut2')}</h4>
            </div>

            <div className="rounded-lg border border-gray-300 p-9">
              <Doughnut options={optionDonnut} data={dataDonutWithIdeas} plugins={[centerTextPlugin]} />
              <h4 className="my-3 text-center text-gray-500">{t('donnut3')}</h4>
            </div>
          </div>
        </>
      )}

      <Divider />
      <div className="my-9">
        <TalentIndividual rawDateStar={rawDateStar} rawDateEnd={rawDateEnd} />
      </div>
      <Divider className="my-9" />
      <div>
        <Collaboration dateStart={dateStart} dateEnd={dateEnd} rawDateStar={rawDateStar} rawDateEnd={rawDateEnd} />
      </div>
    </div>
  );
};

export default ParticipationAndTalent;
