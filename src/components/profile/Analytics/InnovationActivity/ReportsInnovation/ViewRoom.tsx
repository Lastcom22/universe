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
import { Bar, Line } from 'react-chartjs-2';
import Chip from '@mui/material/Chip';
import withLanguage, { type WithLanguageProps } from '@/hof/withLanguage';
import React from 'react';
import { CircularProgress, IconButton, Menu, MenuItem } from '@mui/material';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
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
import { groupObjetsByInterval } from '@/utils/intervalDate/analyticDate';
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

const ViewRoom = ({ dateStart, dateEnd, rawDateStar, rawDateEnd, id, getLanguageId }: PropsAnalytic & WithLanguageProps) => {
  const t = useTranslations('Analytics.InnovationActivity');

  const dateStartWithTime = `${dateStart}T00:00:00`;
  const DateEnd = new Date(`${dateEnd}T23:59:59`);

  const DateStart = new Date(dateStartWithTime);

  const lanId = getLanguageId();

  const { data: roomInfo, isLoading: isLoadingRoom } = api.room.getAnalyticsRoom.useQuery({
    gte: rawDateStar,
    lte: rawDateEnd,
    id: id ?? ''
  });

  const { data: usersData, isLoading } = api.users.userToKrmaByRoom.useQuery({
    gte: rawDateStar,
    lte: rawDateEnd,
    idRoom: id ?? ''
  });

  const [selectedRow, setSelectedRow] = React.useState<User | null>(null);

  const [anchorEl, setAnchorEl] = React.useState<null | HTMLElement>(null);
  const open = Boolean(anchorEl);

  if (isLoadingRoom || !roomInfo || isLoading) {
    return (
      <div className="flex justify-center">
        <CircularProgress />
      </div>
    );
  }

  ChartJS.register(...registerables);

  const handleClose = () => {
    setAnchorEl(null);
  };

  const handleClick = (event: React.MouseEvent<HTMLElement>, row: User) => {
    setAnchorEl(event.currentTarget);
    setSelectedRow(row);
  };

  //category ideas

  const ideasPorCategoria: IdeasPorCategoria = {};

  roomInfo?.ideas.forEach((idea) => {
    const categoryId = idea.categoryId;
    if (!ideasPorCategoria[categoryId]) {
      ideasPorCategoria[categoryId] = 1;
    } else {
      ideasPorCategoria[categoryId]++;
    }
  });

  //ideas chartjs

  const { ObjetsItems: ideas, interval } = groupObjetsByInterval(roomInfo?.ideas, DateStart, DateEnd);

  const labels = Object.keys(ideas);

  const dataValues = labels.map((label) => ideas[label]?.length || 0);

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

  const dataRoomChart = roomInfo?.categories.map((categoria) => ideasPorCategoria[categoria.id] || 0);

  const dataCategory = {
    labels: roomInfo?.categories.map((categoria) => categoria.name),
    datasets: [
      {
        label: `Ideas`,
        data: dataRoomChart,
        fill: true,
        backgroundColor: 'rgba(75,192,192,0.2)',
        borderColor: 'rgba(75,192,192,1)'
      }
    ]
  };

  return (
    <div>
      <div className="bg-headerAnalytics p-4 text-white">
        <h3>
          {roomInfo?.roomInfo.find((roo) => roo.languageId === lanId)?.name ?? roomInfo?.roomInfo[0]?.name ?? ''}
          <Chip label={t('room')} sx={{ backgroundColor: '#777777', color: 'white' }} />
        </h3>
      </div>
      <div className="border border-black p-4">
        <div className="mt-9 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          <CardGeneral counter={roomInfo?.totalIdeas ?? 0} title={t('CardTitle3')} />
          <CardGeneral counter={roomInfo?.contest.length ?? 0} title={t('ContestAll')} />
          <CardGeneral
            counter={roomInfo?.totalUsuariosActive}
            info={
              roomInfo?.totalUsuariosActive > 0
                ? `${(roomInfo?.totalUsuariosActive / roomInfo.users.length) * 100}${t('totalUserAndActive')}`
                : undefined
            }
            title={t('userActive')}
          />
        </div>

        <div className="my-16">
          <h4>{t('roomIdeas')}</h4>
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
          <h4>{t('ideasRCategory')}</h4>
          {dataRoomChart?.every((value) => value === 0) ? (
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
                <Menu anchorEl={anchorEl} open={open} onClose={handleClose}>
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

export default withLanguage(ViewRoom);
