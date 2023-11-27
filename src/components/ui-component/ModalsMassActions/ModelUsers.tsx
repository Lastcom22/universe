import * as React from 'react';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import ArrowDropDownIcon from '@mui/icons-material/ArrowDropDown';
import { Menu, CircularProgress, MenuItem } from '@mui/material';
import { api } from '@/utils/api';
import SelectWithTitle from '../SelectWithTitle';
import { useRouter } from 'next/router';
import { useTranslations } from 'next-intl';

export default function FormDialogUsers({ idsSelect }: { idsSelect: string[] }) {
  const [open, setOpen] = React.useState(false);

  const t = useTranslations('AdminUsers.ModalMass');

  const router = useRouter();
  const [loading, setLoading] = React.useState(false);

  const [openAddRoom, setOpenAddRoom] = React.useState(false);
  const [DeleteRooms, setDeleteRooms] = React.useState(false);

  const { data: room, isLoading: isLoadingRoom } = api.room.getAll.useQuery({});
  const [roomId, setRoomId] = React.useState('');
  const [rooms, totalRooms] = isLoadingRoom ? [[], 0] : room ?? [[], 0];
  console.log(totalRooms);

  const updateMass = api.users.updateMass.useMutation();

  const anchorEl = React.useRef(null);

  const handleClickMenu = () => {
    setOpen(true);
  };

  const CloseDialog = () => {
    setOpenAddRoom(false);
    setDeleteRooms(false);
  };

  const handleClose = () => {
    setOpen(false);
  };

  const handleClickDialog = (actionDel: boolean) => {
    setOpenAddRoom(true);
    setDeleteRooms(actionDel);
  };

  const HandelRoom = (action: boolean) => {
    setLoading(true);
    updateMass
      .mutateAsync({
        idUsers: idsSelect,
        idRoom: roomId,
        deleteInRoom: action
      })
      .then(() => router.reload())
      .catch((err) => console.log(err));
  };

  return (
    <React.Fragment>
      <Button variant="text" disabled={idsSelect.length <= 0} ref={anchorEl} onClick={handleClickMenu} endIcon={<ArrowDropDownIcon />}>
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
        <MenuItem onClick={() => handleClickDialog(false)}>{t('addRoom')}</MenuItem>
        <MenuItem onClick={() => handleClickDialog(true)}>{t('delRoom')}</MenuItem>
      </Menu>

      <Dialog open={openAddRoom} onClose={handleClose}>
        <DialogTitle>{DeleteRooms ? t('TitleDel') : t('titleAdd')}</DialogTitle>
        <DialogContent>
          {!isLoadingRoom && (
            <div>
              <SelectWithTitle
                containerClassName="mb-0"
                id="select-category"
                value={roomId}
                options={rooms?.map((r) => ({ text: r.roomInfo[0]?.name ?? '', value: r.id })) ?? []}
                label={'Room'}
                onChange={(val) => setRoomId(val)}
              />
            </div>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={CloseDialog}>{t('cancel')}</Button>
          <Button onClick={() => HandelRoom(DeleteRooms)}>{t('save')}</Button>
          {loading && <CircularProgress className="text-blue-300" size={20} />}
        </DialogActions>
      </Dialog>
    </React.Fragment>
  );
}
