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

const TalentIndividual = () => {
  const { data: usersData, isLoading } = api.users.getAll.useQuery();

  const [users] = isLoading ? [[], 0] : usersData ?? [[], 0];

  const [selectedRow, setSelectedRow] = React.useState<User | null>(null);

  const [anchorElKarma, setAnchorElKarma] = React.useState<null | HTMLElement>(null);
  const openKarma = Boolean(anchorElKarma);

  const handleCloseKarma = () => {
    setAnchorElKarma(null);
  };

  const handleClickIdeas = (event: React.MouseEvent<HTMLElement>, row: User) => {
    setAnchorElKarma(event.currentTarget);
    setSelectedRow(row);
  };

  const HandleClickA = () => {
    console.log(selectedRow?.id);
  };

  return (
    <div>
      <h3 className="mb-12">Talento individual</h3>

      <div className="my-3 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
        <div>
          <h4 className="mb-4">Usuarios más participativos</h4>
          <TableContainer component={Paper}>
            <Table sx={{ minWidth: 230 }} aria-label="simple table">
              <TableHead>
                <TableRow>
                  <TableCell>Usuario</TableCell>
                  <TableCell>Puntos</TableCell>
                  <TableCell>Origen</TableCell>
                  <TableCell></TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {users.map((row) => (
                  <TableRow key={row.id} sx={{ '&:last-child td, &:last-child th': { border: 0 } }}>
                    <TableCell component="th" scope="row">
                      {row.name}
                    </TableCell>
                    <TableCell align="right">{row.totalKarma}</TableCell>
                    <TableCell align="right">{row.details?.country ?? ''}</TableCell>
                    <TableCell align="right">
                      <IconButton aria-label="Example" onClick={(event) => handleClickIdeas(event, row)}>
                        <MoreVertIcon />
                      </IconButton>
                    </TableCell>
                  </TableRow>
                ))}
                <Menu anchorEl={anchorElKarma} open={openKarma} onClose={handleCloseKarma}>
                  <MenuItem onClick={HandleClickA}>Agradecimento</MenuItem>
                </Menu>
              </TableBody>
            </Table>
          </TableContainer>
        </div>

        <div>
          <h4 className="mb-4">Usuarios con más ideas</h4>
          <TableContainer component={Paper}>
            <Table sx={{ minWidth: 250 }} aria-label="simple table">
              <TableHead>
                <TableRow>
                  <TableCell>Usuario</TableCell>
                  <TableCell align="right">Idea</TableCell>
                  <TableCell align="right">Origen</TableCell>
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
                    <TableCell align="right">{row.details?.country ?? ''}</TableCell>
                    <TableCell align="right">
                      <IconButton aria-label="Example" onClick={(event) => handleClickIdeas(event, row)}>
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
          <h4 className="mb-4">Más ideas evolucionadas</h4>
          <TableContainer component={Paper}>
            <Table sx={{ minWidth: 250 }} aria-label="simple table">
              <TableHead>
                <TableRow>
                  <TableCell>Usuario</TableCell>
                  <TableCell align="right">Idea</TableCell>
                  <TableCell align="right">Origen</TableCell>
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
                      <IconButton aria-label="Example" onClick={(event) => handleClickIdeas(event, row)}>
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
