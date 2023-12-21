/* eslint-disable @typescript-eslint/restrict-template-expressions */
/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable @typescript-eslint/restrict-plus-operands */
/* eslint-disable @typescript-eslint/no-unsafe-call */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable prefer-const */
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
import getUniqueUsers from '@/utils/formatUsers/uniqueUser';
import Image from 'next/image';

const ParticipationAndTalent = ({ dateStart, dateEnd, rawDateStar, rawDateEnd }: PropsAnalytic) => {
  const t = useTranslations('Analytics.ParticipationAndTalentConten');
  const { data: userActive, isLoading: userActiveLoading } = api.users.userActive.useQuery({ gte: rawDateStar, lte: rawDateEnd });

  const { data: userRegister, isLoading: userRegisterLoading } = api.users.getAll.useQuery({
    where: { createdAt: { gte: rawDateStar, lte: rawDateEnd } }
  });

  ChartJS.register(...registerables);

  const centerTextPlugin = {
    id: 'centerText',
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    beforeDraw: (chart: { [x: string]: any; width: any; height: any; ctx: any }) => {
      const width = chart.width;
      const height = chart.height;
      const ctx = chart.ctx;

      const data = chart.data.datasets[0].data;
      const count = (data[0] / (data[0] + data[1])) * 100;

      ctx.restore();
      // Definir el tamaño de la fuente para el texto grande
      const fontSizeBig = (height / 120).toFixed(2);
      ctx.font = fontSizeBig + 'em sans-serif';
      ctx.textBaseline = 'middle';
      // Definir el texto grande y su posición
      const textBig = `${count.toFixed(0)}%`; // El texto que quieres mostrar
      const textXBig = Math.round((width - ctx.measureText(textBig).width) / 2);
      const textYBig = height / 2 - 20; // Restar un poco para dejar espacio al texto pequeño
      // Dibujar el texto grande
      ctx.fillText(textBig, textXBig, textYBig);
      // Definir el tamaño de la fuente para el texto pequeño
      const fontSizeSmall = (height / 250).toFixed(2);
      ctx.font = fontSizeSmall + 'em sans-serif';
      // Definir el texto pequeño y su posición
      const textSmall = `${data[0]} / ${data[0] + data[1]}`; // El texto que quieres mostrar
      const textXSmall = Math.round((width - ctx.measureText(textSmall).width) / 2);
      const textYSmall = height / 2 + 10; // Sumar un poco para dejar espacio al texto grande
      // Dibujar el texto pequeño
      ctx.fillText(textSmall, textXSmall, textYSmall);
      ctx.save();
    }
  };
  const optionDonnut = {
    cutout: '92%',
    plugins: {
      legend: {
        display: false
      }
    }
  };

  if (userActiveLoading || userRegisterLoading || !userRegister || !userActive) {
    return (
      <div className='flex justify-center'>
      <CircularProgress />
    </div>
    );
  }

  const UserToIdeas = userActive?.filter((userToIdeas) => userToIdeas.ideas.length > 0);

  const withIdeas = UserToIdeas && userActive && (UserToIdeas?.length / userActive?.length) * 100;

  const confirmedUser = userRegister[0]?.filter((user) => user.confirmed).length;

  //only Read

  const userReadOnly = userActive
    ?.filter((user) => user.IdeaToUser.every((fil) => fil.hasView && !fil.comment && !fil.hasVoted))
    .filter((user) => user.ideas.length === 0);

  const uniqueUserRead = getUniqueUsers(userReadOnly);

  const [totalOnlyRead, subtractionUser] = [uniqueUserRead.length, userActive.length - uniqueUserRead.length];

  //comments and vote

  const userCommentAnVote = userActive
    ?.flatMap((user) => user.IdeaToUser.filter((fil) => fil.comment || fil.hasVoted))
    .filter((user) => user.user.ideas.length === 0);

  //user unique
  const user = userCommentAnVote.map((us) => us.user);
  const uniqueUser = getUniqueUsers(user);

  const [totalOnlyCommentAnVote, subtractionUserCommentAnVote] = [uniqueUser.length, userActive.length - uniqueUser.length];

  const dataDonutReadOnly = {
    labels: ['users', 'rest'],
    datasets: [
      {
        data: [totalOnlyRead, subtractionUser],
        backgroundColor: ['rgb(231,87,44)', 'rgb(204,204,204)'],
        borderWidth: 2
      }
    ]
  };

  const dataDonutCommentOrVote = {
    labels: ['users', 'rest'],
    datasets: [
      {
        data: [totalOnlyCommentAnVote, subtractionUserCommentAnVote],
        backgroundColor: ['rgb(231,87,44)', 'rgb(204,204,204)'],
        borderWidth: 2
      }
    ]
  };

  const dataDonutWithIdeas = {
    labels: ['users', 'rest'],
    datasets: [
      {
        data: [UserToIdeas.length, userActive.length - UserToIdeas.length],
        backgroundColor: ['rgb(231,87,44)', 'rgb(204,204,204)'],
        borderWidth: 2
      }
    ]
  };
  return (
    <div>
      <div className="my-9 grid grid-cols-1 gap-4 md:grid-cols-1 lg:grid-cols-2">
        <CardGeneral
          counter={userActive?.length ?? 0}
          tooltip={t('tooltiCard1')}
          icon={true}
          info={`${isNaN(withIdeas ?? 0) ? '0' : withIdeas.toFixed(0) || 0}${t('infoCard1')}`}
          title={t('titleCard1')}
        />
        <CardGeneral
          counter={userRegister[0]?.length ?? 0}
          info={userRegister[0]?.length > 0 ? `${(confirmedUser / userRegister[0]?.length) * 100}${t('userConfirmad')}` : t('infoCard2')}
          url="/contests"
          link={userRegister[0]?.length === 0 ? '/' : undefined}
          textLink={userRegister[0]?.length === 0 ? t('textCrad2') : undefined}
          title={t('titleCard2')}
        />
      </div>

      <Divider />
      <h3 className="mt-9">{t('Engagement')}</h3>
      {userActive?.length <= 0 ? (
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
      ): (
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
