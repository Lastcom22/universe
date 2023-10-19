/* eslint-disable @next/next/no-img-element */
import Button from '@/components/ui-component/Button';
import { api } from '@/utils/api';
import { Tab, Tabs, IconButton } from '@mui/material';
import { useTranslations } from 'next-intl';
import { useState } from 'react';
import parse from 'html-react-parser';
import ThumbUpOffAltIcon from '@mui/icons-material/ThumbUpOffAlt';
import ChatBubbleOutlineIcon from '@mui/icons-material/ChatBubbleOutline';
import type { RoomToLanguage, Language, IdeaToLanguage } from '@prisma/client';
import TabPanel from '@/components/ui-component/TabPanel';
import useLocalizeOrDefault from '@/hooks/useLocalizeOrDefault';
import { useRouter } from 'next/router';
import { type roomFull } from '@/pages/admin/rooms';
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

const AdminViewRoom = ({ room, sendNotifications }: { room: roomFull & {ideas: IdeaToLanguage }; languages: Language[] } & WithNotificationProps) => {
  const router = useRouter();
  const t = useTranslations('AdminIdeas.viewRoom');
  const formatter = new Intl.DateTimeFormat('es-ES', { dateStyle: 'long', timeStyle: 'medium' });
  const translate = useLocalizeOrDefault();
  const [tab, setTab] = useState(0);
  const leaveRoom = api.room.leaveRoom.useMutation();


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
          sendNotifications()
          router.reload()})
        .catch((err) => {
          console.log(err);
        });
    }
  };

  const translated = translate<RoomToLanguage & { language: Language }>(room);
  const translatedIdea = translate<IdeaToLanguage & { language: Language }>(room.ideas);

  return (
    <>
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
                    {room.roomInfo.map((l, i) => (
                      <Chip key={i} label={l.language.name} />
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
                  <TableCell align="left">{t('members')}</TableCell>
                  <TableCell align="left">{room.users.length}</TableCell>
                </TableRow>
                <TableRow>
                  <TableCell align="left">{t('ideas')}</TableCell>
                  <TableCell align="left">{room.ideas.length}</TableCell>
                </TableRow>
                <TableRow>
                  <TableCell align="left">{t('contest')}</TableCell>
                  <TableCell align="left">{room.contest.length}</TableCell>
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
                  <TableCell align="left">{parse(translated.publicDescription ?? '')}</TableCell>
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
                {room.ideas.map((u) => (
                  <TableRow key={u.id}>
                      <>
                        <TableCell align="left">
                          <div className="flex items-center">
                            <a>{u.name}</a>
                          </div>
                        </TableCell>
                        <TableCell align="left">{formatter.format(new Date((u.createdAt)))}</TableCell>
                        <TableCell align="left">{formatter.format(new Date((u.updatedAt)))}</TableCell>
                        <TableCell align="left"><IconButton onClick={()=> updateLeaveRoom(true, u.id)}><DeleteIcon /></IconButton></TableCell>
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
                  <TableCell>{'nombre de usuario'}</TableCell>
                  <TableCell>{'categoria'}</TableCell>
                  <TableCell> <ThumbUpOffAltIcon fontSize="small" /></TableCell>
                  <TableCell><ChatBubbleOutlineIcon fontSize="small" /></TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {room.users.map((u) => (
                  <TableRow key={u.id}>
                    {u.image && (
                      <>
                        <TableCell align="left">
                          <div className="flex items-center">
                            <img src={u.image ?? ''} alt={u.name ?? ''} className="mr-2 h-8 w-8 rounded-full" />
                            <span>{u.name}</span>
                          </div>
                        </TableCell>
                        <TableCell align="left">{formatter.format(new Date((u.createdAt)))}</TableCell>
                        <TableCell align="left">{formatter.format(new Date((u.updatedAt)))}</TableCell>
                        <TableCell align="left"><IconButton onClick={()=> updateLeaveRoom(true, u.id)}><DeleteIcon /></IconButton></TableCell>
                      </>
                    )}
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        </TabPanel>
      </div>
    </>
  );
};

export default withNotification(AdminViewRoom);
