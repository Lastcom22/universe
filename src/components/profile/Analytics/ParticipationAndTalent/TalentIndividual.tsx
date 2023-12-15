/* eslint-disable @typescript-eslint/no-unsafe-call */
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
import { useTranslations } from 'next-intl';

type PropsAnalytic = {
  rawDateStar?: string;
  rawDateEnd?: string;
};

const TalentIndividual = ({ rawDateStar, rawDateEnd }: PropsAnalytic) => {
  const t = useTranslations('Analytics.ParticipationAndTalentConten');

  const { data: usersData, isLoading } = api.users.getAll.useQuery();

  const [users] = isLoading ? [[], 0] : usersData ?? [[], 0];

  const { data: userToKarma, isLoading: isLoadingUserToKarma } = api.users.userToKarma.useQuery({ gte: rawDateStar, lte: rawDateEnd });

  const [selectedRow, setSelectedRow] = React.useState<User | null>(null);

  const [anchorEl, setAnchorEl] = React.useState<null | HTMLElement>(null);
  const openKarma = Boolean(anchorEl);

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

  if (isLoadingUserToKarma || !userToKarma) {
    <>....</>;
  }

  console.log(userToKarma);

  return (
    <div>
      <h3 className="mb-12">{t('IndividualTalent')}</h3>

      <div className="my-3 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
        <div>
          <h4 className="mb-4">{t('MoreParticipatoryUsers')}</h4>
          <TableContainer component={Paper}>
            <Table sx={{ minWidth: 230 }} aria-label="simple table">
              <TableHead>
                <TableRow>
                  <TableCell>{t('tabUser')}</TableCell>
                  <TableCell>{t('tabKarma')}</TableCell>
                  <TableCell>{t('tabCity')}</TableCell>
                  <TableCell></TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {userToKarma?.map((row) => {
                 const totalKarmas = row.karmaHistoric.reduce((acc, elem) => acc + elem.karma.value, 0);
                  return (
                    <TableRow key={row.id} sx={{ '&:last-child td, &:last-child th': { border: 0 } }}>
                      <TableCell component="th" scope="row">
                        {row.name}
                      </TableCell>
                      <TableCell align="right">{totalKarmas}</TableCell>
                      <TableCell align="left">{row.details?.cities?.Countries?.name ?? ''}</TableCell>
                      <TableCell align="right">
                        <IconButton aria-label="Example" onClick={(event) => handleClick(event, row)}>
                          <MoreVertIcon />
                        </IconButton>
                      </TableCell>
                    </TableRow>
                  );
                })}
                <Menu anchorEl={anchorEl} open={openKarma} onClose={handleClose}>
                  <MenuItem onClick={HandleClickA}>{t('Thank')}</MenuItem>
                </Menu>
              </TableBody>
            </Table>
          </TableContainer>
        </div>

        <div>
          <h4 className="mb-4">{t('UserIdea')}</h4>
          <TableContainer component={Paper}>
            <Table sx={{ minWidth: 250 }} aria-label="simple table">
              <TableHead>
                <TableRow>
                  <TableCell>{t('tabUser')}</TableCell>
                  <TableCell>{t('tadIdea')}</TableCell>
                  <TableCell>{t('tabCity')}</TableCell>
                  <TableCell align="right"></TableCell>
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
              </TableBody>
            </Table>
          </TableContainer>
        </div>
        <div>
          <h4 className="mb-4">{t('ideasEvolutions')}</h4>
          <TableContainer component={Paper}>
            <Table sx={{ minWidth: 250 }} aria-label="simple table">
              <TableHead>
                <TableRow>
                  <TableCell>{t('tabUser')}</TableCell>
                  <TableCell>{t('tadIdea')}</TableCell>
                  <TableCell>{t('tabCity')}</TableCell>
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
              </TableBody>
            </Table>
          </TableContainer>
        </div>
      </div>
    </div>
  );
};

export default TalentIndividual;
