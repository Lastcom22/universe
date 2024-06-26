/* eslint-disable @typescript-eslint/no-unsafe-call */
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
import { useTranslations } from 'next-intl';
import Image from 'next/image';
import Link from 'next/link';

export type PropsAnalytic = {
  rawDateStar?: string;
  rawDateEnd?: string;
};

const TalentIndividual = ({ rawDateStar, rawDateEnd }: PropsAnalytic) => {
  const t = useTranslations('Analytics.ParticipationAndTalentConten');

  const { data: userToKarma, isLoading: isLoadingUserToKarma } = api.users.userToKarma.useQuery({ gte: rawDateStar, lte: rawDateEnd });
  const { data: userWithIdeas, isLoading: isLoadingUserWithIdeas } = api.users.userWithIdeas.useQuery({
    gte: rawDateStar,
    lte: rawDateEnd
  });
  const { data: userWithIdeasEvolved, isLoading: isLoadingUserWithIdeasEvolved } = api.users.userWithIdeasEvolved.useQuery({
    gte: rawDateStar,
    lte: rawDateEnd
  });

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

  if (isLoadingUserToKarma || isLoadingUserWithIdeas || isLoadingUserWithIdeasEvolved) {
    return (
      <div className='flex justify-center'>
      <CircularProgress />
    </div>
    );
  }

  const sortedUserToKarma = userToKarma?.sort((a, b) => {
    const totalKarmasA = a.karmaHistoric.reduce((acc, elem) => acc + elem.karma.value, 0);
    const totalKarmasB = b.karmaHistoric.reduce((acc, elem) => acc + elem.karma.value, 0);
    return totalKarmasB - totalKarmasA;
  });

  const sortedUserToIdeas = userWithIdeas?.sort((a, b) => {
    const totalIdeasA = a.ideas.length;
    const totalIdeasB = b.ideas.length;
    return totalIdeasB - totalIdeasA;
  })

  const sortedUserToIdeasEvolved = userWithIdeasEvolved?.sort((a, b) => {
    const totalIdeasA = a.ideas.length;
    const totalIdeasB = b.ideas.length;
    return totalIdeasB - totalIdeasA;
  })


  return (
    <div>
      <h3 className="mb-12">{t('IndividualTalent')}</h3>

      <div className="my-3 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
        <div>
          <h4 className="mb-4">{t('MoreParticipatoryUsers')}</h4>
          {userToKarma && userToKarma?.length > 0 ? (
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
                  {sortedUserToKarma?.map((row) => {
                    const totalKarmas = row.karmaHistoric.reduce((acc, elem) => acc + elem.karma.value, 0);
                    return (
                      <TableRow key={row.id} sx={{ '&:last-child td, &:last-child th': { border: 0 } }}>
                        <TableCell component="th" scope="row">
                          {row.name}
                        </TableCell>
                        <TableCell align="right">{totalKarmas}</TableCell>
                        <TableCell align="left">{row.details?.cities?.name ?? ''}</TableCell>
                        <TableCell align="right">
                          <IconButton aria-label="Example" onClick={(event) => handleClick(event, row)}>
                            <MoreVertIcon />
                          </IconButton>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                  <Menu anchorEl={anchorEl} open={openKarma} onClose={handleClose}>
                    <Link href={`/users/${selectedRow?.id ?? ''}/view`}>
                    <MenuItem>{t('view')}</MenuItem>
                    </Link>
                   
                  </Menu>
                </TableBody>
              </Table>
            </TableContainer>
          ) : (
            <div className="h-full w-full">
              <Image src={'/assets/images/NoneDataAnalyticsVertical.png'} alt="error" width={300} height={600} />
            </div>
          )}
        </div>
        <div>
          <h4 className="mb-4">{t('UserIdea')}</h4>
          {sortedUserToIdeas && sortedUserToIdeas.length > 0 ? (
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
                  {sortedUserToIdeas?.map((row) => (
                    <TableRow key={row.id} sx={{ '&:last-child td, &:last-child th': { border: 0 } }}>
                      <TableCell component="th" scope="row">
                        {row.name}
                      </TableCell>
                      <TableCell align="right">{row.ideas.length}</TableCell>
                      <TableCell align="right">{row.details?.cities?.name ?? ''}</TableCell>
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
          ) : (
            <div className="h-full w-full">
              <Image src={'/assets/images/NoneDataAnalyticsVertical.png'} alt="error" width={300} height={600} />
            </div>
          )}
        </div>
        <div>
          <h4 className="mb-4">{t('ideasEvolutions')}</h4>
          {sortedUserToIdeasEvolved && sortedUserToIdeasEvolved.length > 0 ? (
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
                  {sortedUserToIdeasEvolved?.map((row) => (
                    <TableRow key={row.id} sx={{ '&:last-child td, &:last-child th': { border: 0 } }}>
                      <TableCell component="th" scope="row">
                        {row.name}
                      </TableCell>
                      <TableCell align="right">{row.ideas.length}</TableCell>
                      <TableCell align="right">{row.details?.cities?.name ?? ''}</TableCell>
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
          ) : (
            <div className="h-full w-full">
              <Image src={'/assets/images/NoneDataAnalyticsVertical.png'} alt="error" width={300} height={600} />
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default TalentIndividual;
