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
  setOpenNewRoom: () => void;
  openDeleteRoom: boolean;
};

const ModalsMassActionsRooms = ({ idsSelect, openNewRoom, setOpenNewRoom, openDeleteRoom }: props) => {
  const [loading, setLoading] = useState(false);
  const t = useTranslations(`AdminIdeas.modalMass`);
  const router = useRouter();
  const { data: rooms, isLoading: isLoadingRoom } = api.room.getAllMass.useQuery();

  const [roomId, setRoomId] = useState('');
  const changeRoom = api.ideas.updateRoomMass.useMutation();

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
  return (
    <Dialog disablePortal open={openNewRoom} onClose={setOpenNewRoom}>
      <DialogTitle>{t('dialogTitle')}</DialogTitle>
      <DialogContent>
        {!openDeleteRoom && (
          <div>
            <SelectWithTitle
              containerClassName="mb-0"
              loading={isLoadingRoom}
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
        <Button onClick={setOpenNewRoom}>{t('cancel')}</Button>
        <Button onClick={() => HandelRoom(openDeleteRoom)} disabled={openDeleteRoom ? false : !roomId}>
          {t('Save')}
        </Button>
        {loading && <CircularProgress className="text-blue-300" size={20} />}
      </DialogActions>
    </Dialog>
  );
};

export default ModalsMassActionsRooms;
