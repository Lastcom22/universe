/* eslint-disable @next/next/no-img-element */
import { api } from '@/utils/api';
import { Tab, Tabs, IconButton, Menu, MenuItem, Tooltip, Button } from '@mui/material';
import { useTranslations } from 'next-intl';
import { useState } from 'react';
import parse from 'html-react-parser';
import ThumbUpOffAltIcon from '@mui/icons-material/ThumbUpOffAlt';
import ChatBubbleOutlineIcon from '@mui/icons-material/ChatBubbleOutline';
import type { RoomToLanguage, Language, Room, User, Contest, Category } from '@prisma/client';
import TabPanel from '@/components/ui-component/TabPanel';
import useLocalizeOrDefault from '@/hooks/useLocalizeOrDefault';
import { useRouter } from 'next/router';
import Table from '@mui/material/Table';
import withNotification, { type WithNotificationProps } from '@/hof/withNotification';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import Chip from '@mui/material/Chip';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import Paper from '@mui/material/Paper';
import DeleteIcon from '@mui/icons-material/Delete';
import Image from 'next/image';
import MoreVertIcon from '@mui/icons-material/MoreVert';
import { type FullIdea } from '@/components/ui-component/Admin/ExpertArea/RevisionModal';
import Link from 'next/link';
import useUserLanguage from '@/hooks/useUserLanguage';
import DateTimeFormat from '@/utils/dates/DateTimeFormat';

type roomFull = Room & {
  roomInfo: (RoomToLanguage & {
    language: Language;
  })[];
  users: User[];
  contest: Contest[];
  ideas: FullIdea[];
  categories: Category[];
};

const AdminViewRoom = ({ room, sendNotifications }: { room: roomFull; languages: Language[] } & WithNotificationProps) => {
  const router = useRouter();
  const t = useTranslations('AdminIdeas.viewRoom');
  const langUser = useUserLanguage();
  const translate = useLocalizeOrDefault();
  const [tab, setTab] = useState(0);
  const leaveRoom = api.room.leaveRoom.useMutation();

  const leaveIdeaRoom = api.ideas.expelIdeaFromRoom.useMutation();

  const deleteIdea = api.ideas.delete.useMutation();
  const deleteMutation = api.room.delete.useMutation();

  const updateLeaveRoom = (expelled?: boolean, idUser?: string) => {
    const confirmed = window.confirm(t('confirm'));

    if (confirmed) {
      leaveRoom
        .mutateAsync({
          id: room.id ?? '',
          user: idUser ?? '',
          expelled: expelled
        })
        .then(() => {
          sendNotifications();
          router.reload();
        })
        .catch((err) => {
          console.log(err);
        });
    }
  };

  const translated = translate<RoomToLanguage & { language: Language }>(room);
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [selectedRow, setSelectedRow] = useState<FullIdea | null>(null);
  const open = Boolean(anchorEl);
  const handleClose = () => {
    setAnchorEl(null);
    setSelectedRow(null);
  };

  const handleClick = (event: React.MouseEvent<HTMLElement>, row: FullIdea) => {
    setAnchorEl(event.currentTarget);
    setSelectedRow(row);
  };
  const doDelete = (id: string) => {
    deleteMutation
      .mutateAsync({ id: id })
      .then(() => router.reload())
      .catch((err) => console.log(err));
  };

  const HandleClickLeave = () => {
    leaveIdeaRoom
      .mutateAsync({
        id: selectedRow?.id ?? ''
      })
      .then(() => {
        sendNotifications();
        router.reload();
      })
      .catch((err) => {
        console.log(err);
      });
  };

  const HandleClickDeleteIdea = () => {
    deleteIdea
      .mutateAsync({
        id: selectedRow?.id ?? ''
      })
      .then(() => {
        sendNotifications();
        router.reload();
      })
      .catch((err) => {
        console.log(err);
      });
  };

  return (
    <>
      <div className="flex w-full justify-end">
        <Link href={`/rooms/${room.id}/update`}>
          <Button className="mx-5 border border-solid border-blue-500">{t('editRoom')}</Button>
        </Link>
        <Button className="border border-solid border-blue-500" onClick={() => doDelete(room.id)}>
          {t('deleteRoom')}
        </Button>
      </div>
      <div className="w-full rounded">
        <Tabs
          className="ml-7"
          textColor="inherit"
          aria-label="full width tabs example"
          value={tab}
          onChange={(_, val) => setTab(val as number)}
        >
          <Tab label={t('details')} />
          <Tab label={t('content')} />
          <Tab label={t('members')} />
          <Tab label={t('ideas')} />
        </Tabs>
        <TabPanel value={tab} index={0}>
          <TableContainer component={Paper}>
            <Table aria-label="simple table">
              <TableHead>
                <TableRow>
                  <TableCell colSpan={3}>{t('roomDetail')}</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                <TableRow>
                  <TableCell align="left">ID</TableCell>
                  <TableCell align="left">{room.id}</TableCell>
                </TableRow>
                <TableRow>
                  <TableCell align="left">{t('Translations')}</TableCell>
                  <TableCell align="left">
                    {room.roomInfo.map((l) => (
                      <Chip className="mr-2" key={l.id} label={l.language.name} />
                    ))}
                  </TableCell>
                </TableRow>
                <TableRow>
                  <TableCell align="left">{t('title')}</TableCell>
                  <TableCell align="left">{translated.name}</TableCell>
                </TableRow>
                <TableRow>
                  <TableCell align="left">{t('AccessPolicy')}</TableCell>
                  <TableCell align="left">
                    <Chip label={t(`${room.access}`)} color={room.access !== 'INVITATION' ? 'primary' : 'default'} />{' '}
                  </TableCell>
                </TableRow>
                <TableRow>
                  <TableCell align="left">{t('secret')}</TableCell>
                  <TableCell align="left">
                    <Chip label={room.secret ? t('yes') : t('not')} color={room.secret ? 'primary' : 'default'} />{' '}
                  </TableCell>
                </TableRow>
                <TableRow>
                  <TableCell align="left">{t('categories')}</TableCell>
                  <TableCell align="left">
                    {room.categories.map((c, i) => (
                      <Chip className="mr-2" key={i} label={c.name} />
                    ))}
                  </TableCell>
                </TableRow>
                <TableRow>
                  <TableCell align="left">{t('members')}</TableCell>
                  <TableCell align="left">{room.users.length}</TableCell>
                </TableRow>
                <TableRow>
                  <TableCell align="left">{t('ideas')}</TableCell>
                  <TableCell align="left">{room.ideas.length}</TableCell>
                </TableRow>
                <TableRow>
                  <TableCell align="left">{t('contest')}</TableCell>
                  <TableCell align="left">{room.contest?.length}</TableCell>
                </TableRow>
                <TableRow>
                  <TableCell align="left">{t('imagen')}</TableCell>
                  <TableCell align="left">
                    {room.image && <Image src={room.image ?? ''} width={320} height={180} alt="Imagen de la sala"></Image>}
                  </TableCell>
                </TableRow>
              </TableBody>
            </Table>
          </TableContainer>
        </TabPanel>

        <TabPanel value={tab} index={1}>
          <TableContainer component={Paper}>
            <Table aria-label="simple table">
              <TableHead>
                <TableRow>
                  <TableCell colSpan={3}>{t('roomDetail')}</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                <TableRow>
                  <TableCell align="left">{t('descriptionPublic')}</TableCell>
                  <TableCell align="left" className="quill-content">
                    {parse(translated.publicDescription ?? '')}
                  </TableCell>
                </TableRow>
                <TableRow>
                  <TableCell align="left">{t('description')}</TableCell>
                  <TableCell align="left">{parse(translated.description ?? '')}</TableCell>
                </TableRow>
              </TableBody>
            </Table>
          </TableContainer>
        </TabPanel>

        <TabPanel value={tab} index={2}>
          <TableContainer component={Paper}>
            <Table aria-label="simple table">
              <TableHead>
                <TableRow>
                  <TableCell>{t('title')}</TableCell>
                  <TableCell>{t('createArt')}</TableCell>
                  <TableCell>{t('updateArt')}</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {room.users.map((u) => (
                  <TableRow key={u.id}>
                    <>
                      <TableCell align="left">
                        <div className="flex items-center">
                          <img src={u.image ?? ''} alt={u.name ?? ''} className="mr-2 h-8 w-8 rounded-full" />
                          <Link href={`/users/${u.id}/view`} target='_blank'>{u.name}</Link>
                        </div>
                      </TableCell>
                      <TableCell align="left">{DateTimeFormat(new Date(u.createdAt), langUser[1])}</TableCell>
                      <TableCell align="left">{DateTimeFormat(new Date(u.updatedAt), langUser[1])}</TableCell>
                      <TableCell align="left">
                        <Tooltip title={t('deleteuser')}>
                          <IconButton onClick={() => updateLeaveRoom(true, u.id)}>
                            <DeleteIcon />
                          </IconButton>
                        </Tooltip>
                      </TableCell>
                    </>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        </TabPanel>

        <TabPanel value={tab} index={3}>
          <TableContainer component={Paper}>
            <Table aria-label="simple table">
              <TableHead>
                <TableRow>
                  <TableCell>{t('title')}</TableCell>
                  <TableCell>{t('nameUser')}</TableCell>
                  <TableCell>{t('category')}</TableCell>
                  <TableCell>
                    <ThumbUpOffAltIcon fontSize="small" />
                  </TableCell>
                  <TableCell>
                    <ChatBubbleOutlineIcon fontSize="small" />
                  </TableCell>
                  <TableCell>{t('createArt')}</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {room.ideas.map((i) => {
                  return (
                    <TableRow key={i.id}>
                      <>
                        <TableCell align="left">
                          <div className="flex items-center">
                            <span>
                              {' '}
                              <Link href={`/admin/ideas/${i.id}`} className="text-blue-700 hover:text-orange-500">
                                {i?.title ?? ''}
                              </Link>
                            </span>
                          </div>
                        </TableCell>
                        <TableCell align="left">
                          <Link href={`/admin/users/${i.createdBy.id}/view`} className="text-blue-700 hover:text-orange-500">
                            {i.createdBy.name ?? ''}
                          </Link>
                        </TableCell>
                        <TableCell align="left">
                          <Link href={`/admin/categories/${i.category.id}`} className="text-blue-700 hover:text-orange-500">
                            {i.category.name}
                          </Link>
                        </TableCell>
                        <TableCell align="left">{i.totalVotes}</TableCell>
                        <TableCell align="left">
                          <Link href={`/admin/comments/`} className="text-blue-700 hover:text-orange-500">
                            {i.totalComments}
                          </Link>
                        </TableCell>
                        <TableCell align="left">{DateTimeFormat(new Date(i.updatedAt), langUser[1])}</TableCell>
                        <TableCell align="left">
                          <IconButton aria-label="Example" onClick={(event) => handleClick(event, i)}>
                            <MoreVertIcon />
                          </IconButton>
                        </TableCell>
                      </>
                    </TableRow>
                  );
                })}
                <Menu anchorEl={anchorEl} open={open} onClose={handleClose}>
                  <MenuItem onClick={HandleClickLeave}>{t('leaveTheRoom')}</MenuItem>
                  <MenuItem onClick={HandleClickDeleteIdea}>{t('delete')}</MenuItem>
                </Menu>
              </TableBody>
            </Table>
          </TableContainer>
        </TabPanel>
      </div>
      </>
  )
};

export default withNotification(AdminViewRoom);
