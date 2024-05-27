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
  openBag: boolean;
  setOpenBag: () => void;
  openDelBag: boolean;
};

const ModalsMassActionsBag = ({ idsSelect, openBag, setOpenBag, openDelBag }: props) => {
  const [loading, setLoading] = useState(false);
  const t = useTranslations(`AdminIdeas.modalMass`);
  const router = useRouter();
  const { data: bag, isLoading: isLoadingBag } = api.bag.getAll.useQuery();
  const [bagId, setBagId] = useState('');

  const actionMass = api.bag.actionMass.useMutation();

  const HandelBag = (action: boolean) => {
    setLoading(true);
    actionMass
      .mutateAsync({
        idIdeas: idsSelect,
        idBag: bagId,
        deleteBag : action
      })
      .then(() => router.reload())
      .catch((err) => console.log(err));
  };

  return (
    <Dialog disablePortal open={openBag} onClose={setOpenBag}>
      <DialogTitle>{t('dialogTitle')}</DialogTitle>
      <DialogContent>
        {!openDelBag && (
          <div>
            <SelectWithTitle
              containerClassName="mb-0"
              id="select-bag"
              loading={isLoadingBag}
              value={bagId}
              options={bag?.map((t) => ({ text: t.bagInfo[0]?.name ?? '', value: t.id })) ?? []}
              label={t('bags')}
              onChange={(val) => setBagId(val)}
            />
          </div>
        )}
      </DialogContent>
      <DialogActions>
        <Button onClick={setOpenBag}>{t('cancel')}</Button>
        <Button onClick={() => HandelBag(openDelBag)} disabled={openDelBag ? false : !bagId}>
          {t('Save')}
        </Button>
        {loading && <CircularProgress className="text-blue-300" size={20} />}
      </DialogActions>
    </Dialog>
  );
};

export default ModalsMassActionsBag;
