/* eslint-disable @typescript-eslint/restrict-template-expressions */
/* eslint-disable @typescript-eslint/restrict-plus-operands */
/* eslint-disable @typescript-eslint/no-unsafe-argument */
/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable @typescript-eslint/no-unsafe-call */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable prefer-const */
import CardGeneral from '@/components/ui-component/CardAnalyticsGeneral';
import { Chart as ChartJS, registerables } from 'chart.js';
import { Bar, Line, Doughnut } from 'react-chartjs-2';
import Chip from '@mui/material/Chip';
import React from 'react';
import { CircularProgress, IconButton, Menu, MenuItem } from '@mui/material';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import withLanguage, { type WithLanguageProps } from '@/hof/withLanguage';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import MoreVertIcon from '@mui/icons-material/MoreVert';
import Paper from '@mui/material/Paper';
import { api } from '@/utils/api';
import type { User } from '@prisma/client';
import HelpRoundedIcon from '@mui/icons-material/HelpRounded';
import Tooltip from '@mui/material/Tooltip';
import { useTranslations } from 'next-intl';
import { rawFormat } from '@/utils/dates/rawFormat';
import { groupObjetsByInterval } from '@/utils/intervalDate/analyticDate';
import getUniqueUsers from '@/utils/formatUsers/uniqueUser';
import Link from 'next/link';
import Image from 'next/image';

type PropsAnalytic = {
  dateStart: string;
  dateEnd: string;
  rawDateStar?: string;
  rawDateEnd?: string;
  id?: string;
};

interface IdeasPorCategoria {
  [categoryId: string]: number;
}

const ViewContest = ({ rawDateStar, rawDateEnd, id, getLanguageId }: PropsAnalytic & WithLanguageProps) => {
  const t = useTranslations('Analytics.InnovationActivity');
  const LangId = getLanguageId();
  const formatter = new Intl.DateTimeFormat('es-ES', { dateStyle: 'long', timeStyle: 'medium' });

  const { data: dataContest, isLoading: isLoadingContest } = api.contest.getContestAnalytics.useQuery({
    gte: rawDateStar,
    lte: rawDateEnd,
    id: id ?? ''
  });

  const { data: possibleUser, isLoading: isLoadingPossibleUser } = api.users.userToContest.useQuery({
    idContest: id,
    gte: rawDateStar,
    lte: rawDateEnd
  });

  const dateStartContest = rawFormat((dataContest?.startDate as unknown as string) ?? '');
  const dateEndContest = rawFormat((dataContest?.endDate as unknown as string) ?? '');

  const filteredObjectsContest = dataContest?.ideas.filter(
    (obj) => new Date(obj.idea.createdAt) >= new Date(rawDateStar ?? '') && new Date(obj.idea.createdAt) <= new Date(rawDateEnd ?? '')
  );

  const totalInfo = filteredObjectsContest?.reduce(
    (acc, elem) => {
      return {
        views: acc.views + elem.idea?.totalViews ?? 0,
        comments: acc.comments + elem.idea?.totalComments ?? 0,
        voted: acc.voted + elem.idea?.totalVotes ?? 0
      };
    },
    { views: 0, comments: 0, voted: 0 }
  );

  const { data: usersData, isLoading } = api.users.userToKrmaByContest.useQuery({
    gte: rawDateStar,
    lte: rawDateEnd,
    idContest: id ?? ''
  });

  const [selectedRow, setSelectedRow] = React.useState<User | null>(null);

  const [anchorEl, setAnchorEl] = React.useState<null | HTMLElement>(null);
  const openKarma = Boolean(anchorEl);

  ChartJS.register(...registerables);

  const handleClose = () => {
    setAnchorEl(null);
  };

  const handleClick = (event: React.MouseEvent<HTMLElement>, row: User) => {
    setAnchorEl(event.currentTarget);
    setSelectedRow(row);
  };

  const ideasInContest = dataContest?.ideas.map((idea) => idea.idea);

  if (isLoadingContest || isLoading || !ideasInContest || isLoadingPossibleUser || !possibleUser){
    return (
      <div className='flex justify-center'>
        <CircularProgress />
      </div>
    );
  }
    

  const { ObjetsItems: ideas, interval } = groupObjetsByInterval(ideasInContest, new Date(dateStartContest), new Date(dateEndContest));

  const labels = Object.keys(ideas);

  const dataValues = labels.map((label) => ideas[label]?.length || 0);

  const ideasPorCategoria: IdeasPorCategoria = {};

  ideasInContest.forEach((idea) => {
    const categoryId = idea.categoryId;
    if (!ideasPorCategoria[categoryId]) {
      ideasPorCategoria[categoryId] = 1;
    } else {
      ideasPorCategoria[categoryId]++;
    }
  });

  //users index

  const UserToIdeas = possibleUser?.filter((userToIdeas) => userToIdeas.ideas.length > 0);

  const userReadOnly = possibleUser
    ?.filter((user) => user.IdeaToUser.every((fil) => fil.hasView && !fil.comment && !fil.hasVoted))
    .filter((user) => user.ideas.length === 0);

  const uniqueUserRead = getUniqueUsers(userReadOnly);

  const [totalOnlyRead, subtractionUser] = [uniqueUserRead.length, possibleUser.length - uniqueUserRead.length];

  const userCommentAnVote = possibleUser
    ?.flatMap((user) => user.IdeaToUser.filter((fil) => fil.comment || fil.hasVoted))
    .filter((user) => user.user.ideas.length === 0);

  const userComment = userCommentAnVote.map((us) => us.user);
  const uniqueUser = getUniqueUsers(userComment);

  const [totalOnlyCommentAnVote, subtractionUserCommentAnVote] = [uniqueUser.length, possibleUser.length - uniqueUser.length];

  //data in ideas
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
        label: `${t('ideasRange')} ${t(interval ?? 'years')}`,
        data: dataValues,
        fill: true,
        backgroundColor: 'rgba(75,192,192,0.2)',
        borderColor: 'rgba(75,192,192,1)'
      }
    ]
  };

  //category data chart

  const DataCategory = dataContest?.categories.map((categoria) => ideasPorCategoria[categoria.id] || 0);

  const dataCategory = {
    labels: dataContest?.categories.map((categoria) => categoria.name),
    datasets: [
      {
        label: `Ideas`,
        data: DataCategory,
        fill: true,
        backgroundColor: 'rgba(75,192,192,0.2)',
        borderColor: 'rgba(75,192,192,1)'
      }
    ]
  };

  // data char user

  const optionDonnut = {
    cutout: '91%',
    plugins: {
      legend: {
        display: false
      }
    }
  };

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
        data: [UserToIdeas.length, possibleUser.length - UserToIdeas.length],
        backgroundColor: ['rgb(231,87,44)', 'rgb(204,204,204)'],
        borderWidth: 2
      }
    ]
  };

  const centerTextPlugin = {
    id: 'centerText',
    beforeDraw: (chart: { data: any; width: any; height: any; ctx: any }) => {
      const totalUser = chart.data.datasets[0].data[0] + chart.data.datasets[0].data[1];
      const percentage = (chart.data.datasets[0].data[0] / totalUser) * 100;
      const width = chart.width;
      const height = chart.height;
      const ctx = chart.ctx;
      ctx.restore();
      const fontSizeBig = (height / 120).toFixed(2);
      ctx.font = fontSizeBig + 'em sans-serif';
      ctx.textBaseline = 'middle';
      const textBig = isNaN(percentage) ? '0%' : `${percentage.toFixed(0)}%`;
      const textXBig = Math.round((width - ctx.measureText(textBig).width) / 2);
      const textYBig = height / 2 - 20;
      ctx.fillText(textBig, textXBig, textYBig);
      const fontSizeSmall = (height / 250).toFixed(2);
      ctx.font = fontSizeSmall + 'em sans-serif';
      const textSmall = `${chart.data.datasets[0].data[0]}/${totalUser}`;
      const textXSmall = Math.round((width - ctx.measureText(textSmall).width) / 2);
      const textYSmall = height / 2 + 10;
      ctx.fillText(textSmall, textXSmall, textYSmall);
      ctx.save();
    }
  };
  return (
    <div>
      <div className="bg-headerAnalytics p-4 text-white">
        <h3>
          {dataContest?.contestInfo.find((lan) => lan.languageId === LangId)?.title ?? dataContest?.contestInfo[0]?.title ?? ''}
          <Chip label="Contest" sx={{ backgroundColor: '#777777', color: 'white' }} onClick={() => console.log('click')} />
          <h5>{`${t('from')} ${formatter.format(dataContest?.startDate)} ${t('until')} ${formatter.format(dataContest?.endDate)}`}</h5>
        </h3>
      </div>
      <div className="border border-black p-4">
        <div className="mt-9 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-6">
          <CardGeneral counter={dataContest?.ideas.length ?? 0} title={t('CardTitle3')} />
          <CardGeneral counter={filteredObjectsContest?.length ?? 0} title={t('CardTitle1')} />
          <CardGeneral counter={totalInfo?.views ?? 0} title={t('CardTitle2')} />
          <CardGeneral counter={totalInfo?.comments ?? 0} title={t('CardTitle4')} />
          <CardGeneral counter={totalInfo?.voted ?? 0} title={t('CardTitle5')} />
          <CardGeneral counter={possibleUser?.length ?? 0} title={t('CardTitle6')} />
        </div>

        <div className="my-16">
          <h4>{t('ideasInContest')}</h4>
          {dataValues?.every((value) => value === 0) ? (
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

        <div className="my-16">
          <h4>{t('ideasCategory')}</h4>
          {DataCategory?.every((value) => value === 0) ? (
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
              <Bar options={options} data={dataCategory} />
            </>
          )}
        </div>
        <div className="my-16">
          <h3 className="mt-9">{t('user')}</h3>
          {possibleUser.length <= 0 ? (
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
                  <h4 className="my-3 text-center text-gray-500">{t('donnut1')}</h4>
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
        </div>

        <div className="my-16">
          <h4 className="mb-4">{t('usersRoom')}</h4>
          <TableContainer component={Paper}>
            <Table sx={{ minWidth: 250 }} aria-label="simple table">
              <TableHead>
                <TableRow>
                  <TableCell>{t('user')}</TableCell>
                  <TableCell align="right">
                    {t('karma')}
                    <Tooltip title={t('tooltipTabKarma')} placement="top-end" arrow>
                      <HelpRoundedIcon className="text-lg text-gray-500" />
                    </Tooltip>
                  </TableCell>
                  <TableCell align="right"> {t('origins')} </TableCell>
                  <TableCell align="right">
                    <Tooltip title={t('tooltipTabtank')} placement="top-end" arrow>
                      <HelpRoundedIcon className="text-lg text-gray-500" />
                    </Tooltip>
                  </TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {usersData?.map((row) => {
                  const totalKarmas = row.karmaHistoric.reduce((acc, elem) => acc + elem.karma.value, 0);
                  return (
                    <TableRow key={row.id} sx={{ '&:last-child td, &:last-child th': { border: 0 } }}>
                      <TableCell component="th" scope="row">
                        {row.name}
                      </TableCell>
                      <TableCell align="right">{totalKarmas}</TableCell>
                      <TableCell align="right">{row.details?.cities?.name ?? ''}</TableCell>
                      <TableCell align="right">
                        <IconButton aria-label="Example" onClick={(event) => handleClick(event, row)}>
                          <MoreVertIcon />
                        </IconButton>
                      </TableCell>
                    </TableRow>
                  );
                })}
                <Menu anchorEl={anchorEl} open={openKarma} onClose={handleClose}>
                  <Link href={`/users/${selectedRow?.id ?? ''}/view`} target="_blank">
                    <MenuItem>{t('View')}</MenuItem>
                  </Link>
                </Menu>
              </TableBody>
            </Table>
          </TableContainer>
          {usersData && usersData.length <= 0 && (
            <div className="my-4 flex justify-center">
              <h5>{t('thereAreNoUsers')}</h5>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default withLanguage(ViewContest);
