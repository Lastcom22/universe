import * as React from 'react';
import { api } from '@/utils/api';
import { useRouter } from 'next/router';
import { useState } from 'react';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import { CircularProgress } from '@mui/material';
import { useTranslations } from 'next-intl';
import SelectWithTitle from '../../SelectWithTitle';

type props = {
  idsSelect: string[];
  openNewRoom: boolean;
  handleClose: () => void;
  openDeleteRoom: boolean;
};

const ModalsMassActionsRoomsUsers = ({ idsSelect, openNewRoom, handleClose, openDeleteRoom }: props) => {
  const [loading, setLoading] = useState(false);
  const t = useTranslations('AdminUsers.ModalMass');
  const router = useRouter();
  const { data: rooms, isLoading: isLoadingRoom } = api.room.getAllMass.useQuery();

  const [roomId, setRoomId] = useState('');

  const updateMass = api.users.updateMass.useMutation();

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
    <Dialog open={openNewRoom} onClose={handleClose}>
      <DialogTitle>{openDeleteRoom ? t('TitleDel') : t('titleAdd')}</DialogTitle>
      <DialogContent>
          <div>
            <SelectWithTitle
              containerClassName="mb-0"
              id="select-category"
              loading={isLoadingRoom}
              value={roomId}
              options={rooms?.map((r) => ({ text: r.roomInfo[0]?.name ?? '', value: r.id })) ?? []}
              label={'Room'}
              onChange={(val) => setRoomId(val)}
            />
          </div>
      </DialogContent>
      <DialogActions>
        <Button onClick={handleClose}>{t('cancel')}</Button>
        <Button onClick={() => HandelRoom(openDeleteRoom)}>{t('save')}</Button>
        {loading && <CircularProgress className="text-blue-300" size={20} />}
      </DialogActions>
    </Dialog>
  );
};

export default ModalsMassActionsRoomsUsers;
