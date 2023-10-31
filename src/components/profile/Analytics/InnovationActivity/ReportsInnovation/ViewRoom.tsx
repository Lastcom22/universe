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
import React from 'react';
import { IconButton, Menu, MenuItem } from '@mui/material';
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

const ViewRoom = () => {
  const t = useTranslations('Analytics.InnovationActivity');

  const { data: usersData, isLoading } = api.users.getAll.useQuery();

  const [users] = isLoading ? [[], 0] : usersData ?? [[], 0];

  const [selectedRow, setSelectedRow] = React.useState<User | null>(null);

  const [anchorEl, setAnchorEl] = React.useState<null | HTMLElement>(null);
  const open = Boolean(anchorEl);

  ChartJS.register(...registerables);

  const handleClose = () => {
    setAnchorEl(null);
  };

  const handleClick = (event: React.MouseEvent<HTMLElement>, row: User) => {
    setAnchorEl(event.currentTarget);
    setSelectedRow(row);
  };

  const HandleClickA = () => {
    console.log(selectedRow?.id);
  };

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
    labels: [0, 1, 3, 4],
    datasets: [
      {
        label: 'Usuarios',
        data: [2, 1, 5, 4],
        fill: true,
        backgroundColor: 'rgba(75,192,192,0.2)',
        borderColor: 'rgba(75,192,192,1)'
      }
    ]
  };

  return ( 
    <div>
      <div className="bg-HeaderAnalytica p-4 text-white">
        <h3>
          Test Sala Demos *name*
          <Chip label="Sala" sx={{ backgroundColor: '#777777', color: 'white' }} onClick={() => console.log('click')} />
          <h5>Desde el 13/10/2021 hasta 31/10/2023</h5>
        </h3>
      </div>
      <div className="border border-black p-4">
        <div className="mt-9 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          <CardGeneral counter={5} title={t('ContestAll')} />
          <CardGeneral counter={5} title={t('CardTitle3')} />
          <CardGeneral counter={5} title={t('userActive')} />
        </div>

        <div className="my-16">
          <h4>{t('roomIdeas')}</h4>
          <Line options={options} data={data} />
        </div>

        <div className="my-16">
          <h4>{t('ideasRCategory')}</h4>
          <Bar options={options} data={data} />
        </div>

        <div className="my-16">
          <h4 className="mb-4">{t('usersRoom')}</h4>
          <TableContainer component={Paper}>
            <Table sx={{ minWidth: 250 }} aria-label="simple table">
              <TableHead>
                <TableRow>
                  <TableCell>{t('user')}</TableCell>
                  <TableCell align="right">
                    {t('karma')} {' '}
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
                {users.map((row) => (
                  <TableRow key={row.id} sx={{ '&:last-child td, &:last-child th': { border: 0 } }}>
                    <TableCell component="th" scope="row">
                      {row.name}
                    </TableCell>
                    <TableCell align="right">{row.ideas.length}</TableCell>
                    <TableCell align="right">{row.details?.cities?.Countries?.name ?? ''}</TableCell>
                    <TableCell align="right">
                      <IconButton aria-label="Example" onClick={(event) => handleClick(event, row)}>
                        <MoreVertIcon />
                      </IconButton>
                    </TableCell>
                  </TableRow>
                ))}
                <Menu anchorEl={anchorEl} open={open} onClose={handleClose}>
                  <MenuItem onClick={HandleClickA}>{t('tanks')}</MenuItem>
                </Menu>
              </TableBody>
            </Table>
          </TableContainer>
        </div>
      </div>
    </div>
  );
};

export default ViewRoom;
