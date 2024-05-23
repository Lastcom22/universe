import * as React from 'react';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import ArrowDropDownIcon from '@mui/icons-material/ArrowDropDown';
import { CircularProgress, Menu, MenuItem } from '@mui/material';
import { api } from '@/utils/api';
import withNotification, { type WithNotificationProps } from '@/hof/withNotification';
import { useRouter } from 'next/router';
import { useTranslations } from 'next-intl';
import ModalsMassActionsLifeCycle from './ModalIdeas/ActionsMassLifeCycle';
import ModalsMassActionsCategory from './ModalIdeas/ActionsMassCategory';
import ModalsMassActionsRooms from './ModalIdeas/ActionsMassRooms';
import ModalsMassActionsTags from './ModalIdeas/ActionsMassTags';
import ModalsMassActionsContest from './ModalIdeas/ActionMassContest';
import ModalsMassActionsBag from './ModalIdeas/ActionMassBag';

function FormDialog({ idsSelect, sendNotifications }: { idsSelect: string[] } & WithNotificationProps) {
  const t = useTranslations(`AdminIdeas.modalMass`);

  const DeleteIdeaMass = api.ideas.DeleteIdeaMass.useMutation();

  const router = useRouter();
  const [loading, setLoading] = React.useState(false);

  const anchorEl = React.useRef(null);
  const [open, setOpen] = React.useState(false);
  const handleClick = () => {
    setOpen(true);
  };
  const handleClose = () => {
    setOpen(false);
  };

  const [openState, setOpenState] = React.useState(false);
  const [openCategory, setOpenCategory] = React.useState(false);
  const [openNewRoom, setOpenNewRoom] = React.useState(false);
  const [openDeleteRoom, setOpenDeleteRoom] = React.useState(false);
  const [openTags, setOpenTags] = React.useState(false);
  const [openDelTags, setOpenDelTags] = React.useState(false);

  const [openContest, setOpenContest] = React.useState(false);
  const [openDelContest, setOpenDelContest] = React.useState(false);

  const [openBag, setOpenBag] = React.useState(false);
  const [openDelBag, setOpenDelBag] = React.useState(false);

  const [openDeleteIdea, setOpenDeleteIdeas] = React.useState(false);

  const HandelDeleteIdea = () => {
    setLoading(true);
    DeleteIdeaMass.mutateAsync({
      idIdeas: idsSelect
    })
      .then(() => router.reload())
      .catch((err) => console.log(err));
  };

  const handelmenuRoom = (action: boolean) => {
    setOpenNewRoom(true);
    setOpenDeleteRoom(action);
  };

  const handelmenuTags = (action: boolean) => {
    setOpenTags(true);
    setOpenDelTags(action);
  };

  const handelmenuContest = (action: boolean) => {
    setOpenContest(true);
    setOpenDelContest(action);
  };

  const handelmenuBag = (action: boolean) => {
    setOpenBag(true);
    setOpenDelBag(action);
  };

  return (
    <React.Fragment>
      <Button variant="text" disabled={idsSelect.length <= 0} ref={anchorEl} onClick={handleClick} endIcon={<ArrowDropDownIcon />}>
        {t('btn')}
      </Button>
      <Menu
        anchorEl={anchorEl.current}
        open={open}
        disablePortal
        transformOrigin={{ horizontal: 'right', vertical: 'top' }}
        anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
        onClose={handleClose}
      >
        <MenuItem onClick={() => setOpenState(true)}>{t('menuStatus')}</MenuItem>
        <MenuItem onClick={() => setOpenCategory(true)}>{t('menuCategory')}</MenuItem>
        <MenuItem onClick={() => handelmenuRoom(false)}>{t('menuRoom')}</MenuItem>
        <MenuItem onClick={() => handelmenuRoom(true)}>{t('menuExpRoom')}</MenuItem>
        <MenuItem onClick={() => handelmenuTags(false)}>{t('menuTag')}</MenuItem>
        <MenuItem onClick={() => handelmenuTags(true)}>{t('menuExpTag')}</MenuItem>
        <MenuItem onClick={() => handelmenuContest(false)}>{t('menuContest')}</MenuItem>
        <MenuItem onClick={() => handelmenuContest(true)}>{t('menuExpContest')}</MenuItem>
        <MenuItem onClick={() => handelmenuBag(false)}>{t('AddBags')}</MenuItem>
        <MenuItem onClick={() => handelmenuBag(true)}>{t('DelBag')}</MenuItem>
        <MenuItem onClick={() => setOpenDeleteIdeas(true)}>{t('delete')}</MenuItem>
      </Menu>

      {openState && (
        <ModalsMassActionsLifeCycle
          sendNotifications={sendNotifications}
          idsSelect={idsSelect}
          openModal={openState}
          closeModal={() => setOpenState(false)}
        />
      )}

      {openCategory && (
        <ModalsMassActionsCategory
          sendNotifications={sendNotifications}
          idsSelect={idsSelect}
          openModal={openCategory}
          closeModal={() => setOpenCategory(false)}
        />
      )}

      {(openNewRoom || openDeleteRoom) && (
        <ModalsMassActionsRooms
          idsSelect={idsSelect}
          openNewRoom={openNewRoom}
          openDeleteRoom={openDeleteRoom}
          setOpenNewRoom={() => setOpenNewRoom(false)}
        />
      )}

      {(openDelTags || openTags) && (
        <ModalsMassActionsTags idsSelect={idsSelect} openDelTags={openDelTags} openTags={openTags} setOpenTags={() => setOpenTags(false)} />
      )}

      {(openContest || openDelContest) && (
        <ModalsMassActionsContest
          idsSelect={idsSelect}
          openContest={openContest}
          openDelContest={openDelContest}
          setOpenContest={() => setOpenContest(false)}
        />
      )}

      {(openBag || openDelBag) && (
        <ModalsMassActionsBag
          idsSelect={idsSelect}
          openBag={openBag}
          openDelBag={openDelBag}
          setOpenBag={() => setOpenBag(false)}
        />
      )}

      <Dialog disablePortal open={openDeleteIdea} onClose={() => setOpenDeleteIdeas(false)}>
        <DialogTitle>{t('dialogTitle')}</DialogTitle>
        <DialogContent></DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenDeleteIdeas(false)}>{t('cancel')}</Button>
          <Button onClick={HandelDeleteIdea}>{t('delete')}</Button>
          {loading && <CircularProgress className="text-blue-300" size={20} />}
        </DialogActions>
      </Dialog>
    </React.Fragment>
  );
}

export default withNotification(FormDialog);
