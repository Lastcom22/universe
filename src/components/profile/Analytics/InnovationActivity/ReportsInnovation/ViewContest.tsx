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

const ViewContest = () => {
  const { data: usersData, isLoading } = api.users.getAll.useQuery();

  const [users] = isLoading ? [[], 0] : usersData ?? [[], 0];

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

  const optionDonnut = {
    cutout: '92%',
    plugins: {
      legend: {
        display: false
      }
    }
  };
  const dataDonut = {
    labels: ['users', 'none'],
    datasets: [
      {
        data: [3, 9],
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
      const textBig = `${percentage}%`;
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
      <div className="bg-primaryDark p-4 text-white">
        <h3>
          Test concurso Demos *name*
          <Chip label="Contest" sx={{ backgroundColor: '#777777', color: 'white' }} onClick={() => console.log('click')} />
          <h5>Desde el 13/10/2021 hasta 31/10/2023</h5>
        </h3>
      </div>
      <div className="border border-black p-4">
        <div className="mt-9 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-6">
          <CardGeneral counter={5} title="Ideas en el período " />
          <CardGeneral counter={5} title="Visitas " />
          <CardGeneral counter={5} title="Ideas totales " />
          <CardGeneral counter={5} title="Comentarios " />
          <CardGeneral counter={5} title="Votos " />
          <CardGeneral counter={5} title="Posibles participantes " />
        </div>

        <div className="my-16">
          <h4>Ideas en el concurso</h4>
          <Line options={options} data={data} />
        </div>

        <div className="my-16">
          <h4>Ideas por categorías</h4>
          <Bar options={options} data={data} />
        </div>

        <div className="my-16">
          <h3 className="mt-9">Usuarios</h3>
          <div className="my-5 grid grid-cols-1 gap-5 md:grid-cols-3">
            <div className="rounded-lg border border-gray-300 p-9">
              <Doughnut options={optionDonnut} data={dataDonut} plugins={[centerTextPlugin]} />
              <h4 className="my-3 text-center text-gray-500">Sin ideas, votos o comentarios</h4>
            </div>

            <div className="rounded-lg border border-gray-300 p-9">
              <Doughnut options={optionDonnut} data={dataDonut} plugins={[centerTextPlugin]} />
              <h4 className="my-3 text-center text-gray-500">Con sólo votos y/o comentarios</h4>
            </div>

            <div className="rounded-lg border border-gray-300 p-9">
              <Doughnut options={optionDonnut} data={dataDonut} plugins={[centerTextPlugin]} />
              <h4 className="my-3 text-center text-gray-500">Con ideas</h4>
            </div>
          </div>
        </div>

        <div className="my-16">
          <h4 className="mb-4">Usuarios más participativos</h4>
          <TableContainer component={Paper}>
            <Table sx={{ minWidth: 250 }} aria-label="simple table">
              <TableHead>
                <TableRow>
                  <TableCell>Usuario</TableCell>
                  <TableCell align="right">
                    Puntos {' '}
                    <Tooltip title="La suma de los puntos ganados por crear ideas, comentarios y votos." placement="top-end" arrow>
                      <HelpRoundedIcon className="text-lg text-gray-500" />
                    </Tooltip>
                  </TableCell>
                  <TableCell align="right"> Origen </TableCell>
                  <TableCell align="right">
         
                    <Tooltip title="Al agradecer la participación de un usuario, incrementas su engagement." placement="top-end" arrow>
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
                    <TableCell align="right">{row.details?.country ?? ''}</TableCell>
                    <TableCell align="right">
                      <IconButton aria-label="Example" onClick={(event) => handleClick(event, row)}>
                        <MoreVertIcon />
                      </IconButton>
                    </TableCell>
                  </TableRow>
                ))}
                <Menu anchorEl={anchorEl} open={openKarma} onClose={handleClose}>
                  <MenuItem onClick={HandleClickA}>Agradecimento</MenuItem>
                </Menu>
              </TableBody>
            </Table>
          </TableContainer>
        </div>
      </div>
    </div>
  );
};

export default ViewContest;
