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
  openContest: boolean;
  setOpenContest: () => void;
  openDelContest: boolean;
};

const ModalsMassActionsContest = ({ idsSelect, openContest, setOpenContest, openDelContest }: props) => {
  const [loading, setLoading] = useState(false);
  const t = useTranslations(`AdminIdeas.modalMass`);
  const router = useRouter();
  const { data: contest, isLoading: isLoadingContest } = api.contest.getAllMass.useQuery();
  const [contestId, setContestId] = useState('');

  const updateContestMass = api.ideas.updateContestMass.useMutation();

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

  return (
    <Dialog disablePortal open={openContest} onClose={setOpenContest}>
      <DialogTitle>{t('dialogTitle')}</DialogTitle>
      <DialogContent>
  
          <div>
            <SelectWithTitle
              containerClassName="mb-0"
              id="select-category"
              loading={isLoadingContest}
              value={contestId}
              options={contest?.map((t) => ({ text: t.contestInfo[0]?.title ?? '', value: t.id })) ?? []}
              label={t('contest')}
              onChange={(val) => setContestId(val)}
            />
          </div>
      </DialogContent>
      <DialogActions>
        <Button onClick={setOpenContest}>{t('cancel')}</Button>
        <Button onClick={() => HandelContest(openDelContest)} disabled={openDelContest ? false : !contestId}>
          {t('Save')}
        </Button>
        {loading && <CircularProgress className="text-blue-300" size={20} />}
      </DialogActions>
    </Dialog>
  );
};

export default ModalsMassActionsContest;
