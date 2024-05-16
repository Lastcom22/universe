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
  openTags: boolean;
  setOpenTags: () => void;
  openDelTags: boolean;
};

const ModalsMassActionsTags = ({ idsSelect, openTags, setOpenTags, openDelTags }: props) => {
  const { data: tagData, isLoading: tagLoading } = api.tag.getAll.useQuery();
  const [tag, setTag] = useState('');

  const [loading, setLoading] = useState(false);
  const t = useTranslations(`AdminIdeas.modalMass`);
  const router = useRouter();

  const changeTag = api.ideas.updateTagMass.useMutation();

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

  return (
    <Dialog disablePortal open={openTags} onClose={setOpenTags}>
      <DialogTitle>{t('dialogTitle')}</DialogTitle>
      <DialogContent>
       
          <div>
            <SelectWithTitle
              containerClassName="mb-0"
              id="select-category"
              loading={tagLoading}
              value={tag}
              options={tagData?.map((t) => ({ text: t.name, value: t.id })) ?? []}
              label={t('tags')}
              onChange={(val) => setTag(val)}
            />
          </div>
      </DialogContent>
      <DialogActions>
        <Button onClick={setOpenTags}>{t('cancel')}</Button>
        <Button onClick={() => HandelTag(openDelTags)} disabled={openDelTags ? false : !tag}>
          {t('Save')}
        </Button>
        {loading && <CircularProgress className="text-blue-300" size={20} />}
      </DialogActions>
    </Dialog>
  );
};

export default ModalsMassActionsTags;
