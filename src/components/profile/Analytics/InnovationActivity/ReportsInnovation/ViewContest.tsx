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
import Link from 'next/link';
import Image from 'next/image';
import { centerTextPlugin } from '@/utils/pluginsChartjs/pluginDoughnut';
import useUserLanguage from '@/hooks/useUserLanguage';
import DateTimeFormat from '@/utils/dates/DateTimeFormat';

type PropsAnalytic = {
  dateStart: string;
  dateEnd: string;
  rawDateStar?: string;
  rawDateEnd?: string;
  id?: string;
};

const ViewContest = ({ rawDateStar, rawDateEnd, id, getLanguageId }: PropsAnalytic & WithLanguageProps) => {
  const t = useTranslations('Analytics.InnovationActivity');
  const LangId = getLanguageId();
  const langUser = useUserLanguage();

  const { data, isLoading: isLoadingContest } = api.analytics.getAllInnovationActivityContest.useQuery({
    gte: rawDateStar,
    lte: rawDateEnd,
    id: id ?? ''
  });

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

  if (isLoadingContest || isLoading || !data) {
    return (
      <div className="flex justify-center">
        <CircularProgress />
      </div>
    );
  }

  const {
    dataValues,
    totalInfo,
    filteredObjectsContest,
    ideasInContest,
    interval,
    endDateContest,
    labels,
    startDateContest,
    DataCategory,
    UserToIdeas,
    contestInfo,
    possibleUser,
    labelsCategory,
    totalOnlyRead,
    subtractionUser,
    totalOnlyCommentAnVote,
    subtractionUserCommentAnVote
  } = data;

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
  const dataChart = {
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

  const dataCategory = {
    labels: labelsCategory,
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
        data: [UserToIdeas, possibleUser - UserToIdeas],
        backgroundColor: ['rgb(231,87,44)', 'rgb(204,204,204)'],
        borderWidth: 2
      }
    ]
  };

  const sortedUserToKarma = [...(usersData ?? [])].sort((a, b) => {
    const totalKarmasA = a.karmaHistoric.reduce((acc, elem) => acc + elem.karma.value, 0);
    const totalKarmasB = b.karmaHistoric.reduce((acc, elem) => acc + elem.karma.value, 0);
    return totalKarmasB - totalKarmasA;
  });

  return (
    <div>
      <div className="bg-headerAnalytics p-4 text-white">
        <h3>
          {contestInfo?.find((lan) => lan.languageId === LangId)?.title ?? contestInfo?.[0]?.title ?? ''}
          <Chip label="Contest" sx={{ backgroundColor: '#777777', color: 'white' }} />
          <h5>{`${t('from')} ${DateTimeFormat(startDateContest, langUser[1])} ${t('until')} ${DateTimeFormat(
            endDateContest,
            langUser[1]
          )}`}</h5>
        </h3>
      </div>
      <div className="border border-black p-4">
        <div className="mt-9 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-6">
          <CardGeneral counter={ideasInContest ?? 0} title={t('CardTitle3')} />
          <CardGeneral counter={filteredObjectsContest ?? 0} title={t('CardTitle1')} />
          <CardGeneral counter={totalInfo?.views ?? 0} title={t('CardTitle2')} />
          <CardGeneral counter={totalInfo?.comments ?? 0} title={t('CardTitle4')} />
          <CardGeneral counter={totalInfo?.voted ?? 0} title={t('CardTitle5')} />
          <CardGeneral counter={possibleUser ?? 0} title={t('CardTitle6')} />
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
              <Line options={options} data={dataChart} />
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
          {possibleUser <= 0 ? (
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
                {sortedUserToKarma?.map((row) => {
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
