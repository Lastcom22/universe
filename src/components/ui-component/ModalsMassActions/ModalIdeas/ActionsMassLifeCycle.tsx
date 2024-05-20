import { api } from '@/utils/api';
import { useRouter } from 'next/router';
import { useState } from 'react';
import { type WithNotificationProps } from '@/hof/withNotification';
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
  openModal: boolean;
  closeModal: () => void;
};

const ModalsMassActionsLifeCycle = ({ sendNotifications, idsSelect, openModal, closeModal }: props & WithNotificationProps) => {
    const t = useTranslations(`AdminIdeas.modalMass`);
  const { data: lifeCycleData, isLoading: isLoadingLifeCycle } = api.lifeCycle.getAll.useQuery();
  const [lifeCycle, setLifeCycle] = useState('');
  const [loading, setLoading] = useState(false);
  const changeStatus = api.ideas.updateStateMass.useMutation();
  const router = useRouter();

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

  return (
    <Dialog disablePortal open={openModal} onClose={closeModal}>
      <DialogTitle>{t('dialogTitle')}</DialogTitle>
      <DialogContent>
          <>
            <SelectWithTitle
              containerClassName="mb-0"
              id="select-status"
              loading={isLoadingLifeCycle}
              className="mt-1 text-xs"
              value={lifeCycle}
              onChange={(val) => setLifeCycle(val)}
              options={lifeCycleData?.map((lc) => ({ text: lc.name, value: lc.id })) ?? []}
              label={t('status')}
            />
          </>
      </DialogContent>
      <DialogActions>
        <Button onClick={closeModal}>{t('cancel')}</Button>
        <Button onClick={HandelStatus} disabled={!lifeCycle}>
          {t('Save')}
        </Button>
        {loading && <CircularProgress className="text-blue-300" size={20} />}
      </DialogActions>
    </Dialog>
  );
};

export default ModalsMassActionsLifeCycle;
