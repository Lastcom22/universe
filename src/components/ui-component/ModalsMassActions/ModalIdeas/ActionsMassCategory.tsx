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
  
  const ModalsMassActionsCategory = ({ sendNotifications, idsSelect, openModal, closeModal }: props & WithNotificationProps) => {
    const [loading, setLoading] = useState(false);
    const t = useTranslations(`AdminIdeas.modalMass`);
    const router = useRouter();

    const { data: categories, isLoading: isLoadingCategories } = api.category.getAll.useQuery();
    const [category, setCategory] = useState('');

    const changeCategory = api.ideas.updateCategoryMass.useMutation();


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

    return ( 
        <Dialog disablePortal open={openModal} onClose={closeModal}>
        <DialogTitle>{t('dialogTitle')}</DialogTitle>
        <DialogContent>
            <div>
              <SelectWithTitle
                containerClassName="mb-0"
                id="select-category"
                loading={isLoadingCategories}
                value={category}
                options={categories?.map((c) => ({ text: c.name, value: c.id })) ?? []}
                label={t('category')}
                onChange={(val) => setCategory(val)}
              />
            </div>
        </DialogContent>
        <DialogActions>
          <Button onClick={closeModal}>{t('cancel')}</Button>
          <Button onClick={HandelCategory} disabled={!category}>
            {t('Save')}
          </Button>
          {loading && <CircularProgress className="text-blue-300" size={20} />}
        </DialogActions>
      </Dialog>
    )
  }

  export default ModalsMassActionsCategory;