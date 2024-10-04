import * as React from 'react';
import Button from '@mui/material/Button';
import ArrowDropDownIcon from '@mui/icons-material/ArrowDropDown';
import { Menu, MenuItem } from '@mui/material';
import { useTranslations } from 'next-intl';
import ModalsMassActionsRoomsUsers from './ModalsMassUsers/ActionsModalRoom';

export default function FormDialogUsers({ idsSelect }: { idsSelect: string[] }) {
  const [open, setOpen] = React.useState(false);

  const t = useTranslations('AdminUsers.ModalMass');

  const [openAddRoom, setOpenAddRoom] = React.useState(false);
  const [DeleteRooms, setDeleteRooms] = React.useState(false);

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

      {(DeleteRooms || openAddRoom) && (
        <ModalsMassActionsRoomsUsers
          idsSelect={idsSelect}
          openDeleteRoom={DeleteRooms}
          openNewRoom={openAddRoom}
          handleClose={CloseDialog}
        />
      )}
    </React.Fragment>
  );
}
