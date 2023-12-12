import * as React from 'react';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import ArrowDropDownIcon from '@mui/icons-material/ArrowDropDown';
import { Menu, CircularProgress, MenuItem } from '@mui/material';
import { api } from '@/utils/api';
import { useRouter } from 'next/router';
import { useTranslations } from 'next-intl';

export default function FormDialogDelete({
  idsSelect,
  type
}: {
  idsSelect: string[];
  type: 'CAT' | 'ROOM' | 'CONTEST' | 'COMM' | 'STATUS';
}) {
  const [open, setOpen] = React.useState(false);
  const t = useTranslations(`modalDeleteMass`);

  const router = useRouter();
  const [loading, setLoading] = React.useState(false);

  const [openDelete, setOpenDelete] = React.useState(false);

  const DeleteCatMass = api.category.deleteMass.useMutation();
  const DeleteRoomMass = api.room.deleteMass.useMutation();
  const DeleteCommMass = api.comment.deleteMass.useMutation();
  const DeleteStatusMass = api.lifeCycle.deleteMass.useMutation();

  const anchorEl = React.useRef(null);

  const handleClickMenu = () => {
    setOpen(true);
  };

  const handleClose = () => {
    setOpen(false);
  };

  const handleClickDialog = () => {
    setOpenDelete(true);
  };

  const HandelDelete = () => {
    setLoading(true);
    if (type === 'CAT') {
      DeleteCatMass.mutateAsync({
        idCategory: idsSelect
      })
        .then(() => router.reload())
        .catch((err) => console.log(err));
    } else if (type === 'ROOM') {
      DeleteRoomMass.mutateAsync({
        idRooms: idsSelect
      })
        .then(() => router.reload())
        .catch((err) => console.log(err));
    } else if (type === 'COMM') {
      DeleteCommMass.mutateAsync({
        idComments: idsSelect
      })
        .then(() => router.reload())
        .catch((err) => console.log(err));
    } else if (type === 'STATUS') {
      DeleteStatusMass.mutateAsync({
        idStatus: idsSelect
      })
        .then(() => router.reload())
        .catch((err) => console.log(err));
    }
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
        <MenuItem onClick={handleClickDialog}>{t('title')}</MenuItem>
      </Menu>

      <Dialog open={openDelete} onClose={handleClose}>
        <DialogTitle>{t('title')}</DialogTitle>
        <DialogContent>{t('desc')}</DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenDelete(false)}>{t('Cancel')}</Button>
          <Button onClick={HandelDelete}>{t('title')}</Button>
          {loading && <CircularProgress className="text-blue-300" size={20} />}
        </DialogActions>
      </Dialog>
    </React.Fragment>
  );
}
