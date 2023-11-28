import * as React from 'react';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import ArrowDropDownIcon from '@mui/icons-material/ArrowDropDown';
import { CircularProgress, Menu, MenuItem } from '@mui/material';
import { api } from '@/utils/api';
import SelectWithTitle from '../SelectWithTitle';
import withNotification, { type WithNotificationProps } from '@/hof/withNotification';
import { useRouter } from 'next/router';
import { useTranslations } from 'next-intl';

function FormDialog({ idsSelect, sendNotifications }: { idsSelect: string[] } & WithNotificationProps) {
  const t = useTranslations(`AdminIdeas.modalMass`);

  const { data: lifeCycleData, isLoading: isLoadingLifeCycle } = api.lifeCycle.getAll.useQuery();
  const [lifeCycle, setLifeCycle] = React.useState('');

  const { data: categories, isLoading: isLoadingCategories } = api.category.getAll.useQuery();
  const [category, setCategory] = React.useState('');

  const { data: room, isLoading: isLoadingRoom } = api.room.getAll.useQuery({});
  const [roomId, setRoomId] = React.useState('');
  const [rooms, totalRooms] = isLoadingRoom ? [[], 0] : room ?? [[], 0];
  console.log(totalRooms);

  const { data: tagData, isLoading: tagLoading } = api.tag.getAll.useQuery();
  const [tag, setTag] = React.useState('');

  const { data: contest, isLoading: isLoadingContest } = api.contest.getAll.useQuery({});
  const [contestId, setContestId] = React.useState('');

  const changeStatus = api.ideas.updateStateMass.useMutation();
  const changeCategory = api.ideas.updateCategoryMass.useMutation();
  const changeRoom = api.ideas.updateRoomMass.useMutation();
  const changeTag = api.ideas.updateTagMass.useMutation();
  const updateContestMass = api.ideas.updateContestMass.useMutation();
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

  const [openDeleteIdea, setOpenDeleteIdeas] = React.useState(false);

  const HandelStatus = () => {
    setLoading(true);
    changeStatus
      .mutateAsync({
        idIdeas: idsSelect,
        idStatus: lifeCycle
      })
      .then(() => {
        router.reload();
        sendNotifications();
      })
      .catch((err) => console.log(err));
  };

  const HandelCategory = () => {
    setLoading(true);
    changeCategory
      .mutateAsync({
        idIdeas: idsSelect,
        idCategory: category
      })
      .then(() => {
        router.reload();
        sendNotifications();
      })
      .catch((err) => console.log(err));
  };

  const HandelRoom = (action: boolean) => {
    setLoading(true);
    changeRoom
      .mutateAsync({
        idIdeas: idsSelect,
        idRoom: roomId,
        deleteRoom: action
      })
      .then(() => router.reload())
      .catch((err) => console.log(err));
  };

  const HandelTag = (action: boolean) => {
    setLoading(true);
    changeTag
      .mutateAsync({
        idIdeas: idsSelect,
        idTags: tag,
        deleteTag: action
      })
      .then(() => router.reload())
      .catch((err) => console.log(err));
  };

  const HandelContest = (action: boolean) => {
    setLoading(true);
    updateContestMass
      .mutateAsync({
        idIdeas: idsSelect,
        idContest: contestId,
        deleteContest: action
      })
      .then(() => router.reload())
      .catch((err) => console.log(err));
  };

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
        <MenuItem onClick={() => setOpenDeleteIdeas(true)}>{t('delete')}</MenuItem>
      </Menu>

      <Dialog disablePortal open={openState} onClose={() => setOpenState(false)}>
        <DialogTitle>{t('dialogTitle')}</DialogTitle>
        <DialogContent>
          {!isLoadingLifeCycle && (
            <>
              <SelectWithTitle
                containerClassName="mb-0"
                id="select-status"
                className="mt-1 text-xs"
                value={lifeCycle}
                onChange={(val) => setLifeCycle(val)}
                options={lifeCycleData?.map((lc) => ({ text: lc.name, value: lc.id })) ?? []}
                label={t('status')}
              />
            </>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenState(false)}>{t('cancel')}</Button>
          <Button onClick={HandelStatus} disabled={!lifeCycle}>
            {t('Save')}
          </Button>
          {loading && <CircularProgress className="text-blue-300" size={20} />}
        </DialogActions>
      </Dialog>

      <Dialog disablePortal open={openCategory} onClose={() => setOpenCategory(false)}>
        <DialogTitle>{t('dialogTitle')}</DialogTitle>
        <DialogContent>
          {!isLoadingCategories && (
            <div>
              <SelectWithTitle
                containerClassName="mb-0"
                id="select-category"
                value={category}
                options={categories?.map((c) => ({ text: c.name, value: c.id })) ?? []}
                label={t('category')}
                onChange={(val) => setCategory(val)}
              />
            </div>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenCategory(false)}>{t('cancel')}</Button>
          <Button onClick={HandelCategory} disabled={!category}>
            {t('Save')}
          </Button>
          {loading && <CircularProgress className="text-blue-300" size={20} />}
        </DialogActions>
      </Dialog>

      <Dialog disablePortal open={openNewRoom} onClose={() => setOpenNewRoom(false)}>
        <DialogTitle>{t('dialogTitle')}</DialogTitle>
        <DialogContent>
          {!isLoadingRoom && !openDeleteRoom && (
            <div>
              <SelectWithTitle
                containerClassName="mb-0"
                id="select-category"
                value={roomId}
                options={rooms?.map((r) => ({ text: r.roomInfo[0]?.name ?? '', value: r.id })) ?? []}
                label={t('room')}
                onChange={(val) => setRoomId(val)}
              />
            </div>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenNewRoom(false)}>{t('cancel')}</Button>
          <Button onClick={() => HandelRoom(openDeleteRoom)} disabled={openDeleteRoom ? false : !roomId}>
            {t('Save')}
          </Button>
          {loading && <CircularProgress className="text-blue-300" size={20} />}
        </DialogActions>
      </Dialog>

      <Dialog disablePortal open={openTags} onClose={() => setOpenTags(false)}>
        <DialogTitle>{t('dialogTitle')}</DialogTitle>
        <DialogContent>
          {!tagLoading && (
            <div>
              <SelectWithTitle
                containerClassName="mb-0"
                id="select-category"
                value={tag}
                options={tagData?.map((t) => ({ text: t.name, value: t.id })) ?? []}
                label={t('tags')}
                onChange={(val) => setTag(val)}
              />
            </div>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenTags(false)}>{t('cancel')}</Button>
          <Button onClick={() => HandelTag(openDelTags)} disabled={openDelTags ? false : !tag}>
            {t('Save')}
          </Button>
          {loading && <CircularProgress className="text-blue-300" size={20} />}
        </DialogActions>
      </Dialog>

      <Dialog disablePortal open={openContest} onClose={() => setOpenContest(false)}>
        <DialogTitle>{t('dialogTitle')}</DialogTitle>
        <DialogContent>
          {!isLoadingContest && (
            <div>
              <SelectWithTitle
                containerClassName="mb-0"
                id="select-category"
                value={contestId}
                options={contest?.map((t) => ({ text: t.contestInfo[0]?.title ?? '', value: t.id })) ?? []}
                label={t('contest')}
                onChange={(val) => setContestId(val)}
              />
            </div>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenContest(false)}>{t('cancel')}</Button>
          <Button onClick={() => HandelContest(openDelContest)} disabled={openDelContest ? false : !contestId}>
            {t('Save')}
          </Button>
          {loading && <CircularProgress className="text-blue-300" size={20} />}
        </DialogActions>
      </Dialog>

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
