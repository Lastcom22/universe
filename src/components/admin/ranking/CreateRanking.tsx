import { useState } from 'react';
import ArticleWithTitle from '@/components/ui-component/ArticleWithTitle';
import { useTranslations } from 'next-intl';
import { Button, TextField } from '@mui/material';
import { api } from '@/utils/api';
import { useRouter } from 'next/router';
import withSnackbar, { type WithSnackbarProps } from '@/hoc/withSnackbar';

const CreateRanking = ({toggleToast}: WithSnackbarProps) => {
  const router = useRouter();
  const t = useTranslations('AdminConfig.createRanking');
  const [id, setId] = useState('');
  const [position, setPosition] = useState('');

  const saveFn = api.ranking.create.useMutation();

  const doSave = () => {
    saveFn
      .mutateAsync({
        id,
        position
      })
      .then(() => {
        router.back();
      })
      .catch((err) => {
        toggleToast(t('create_ranking_error'))
        console.error(err);
      });
  };

  return (
    <>
      <div className="w-full bg-white px-5 pb-10 pt-10 shadow shadow-gray-400">
        <ArticleWithTitle title={t('add_ranking')} />
        <TextField
          id="outlined-basic"
          value={id}
          label={t('id_tag')}
          variant="outlined"
          className="my-4 w-full"
          onChange={(ev) => setId(ev.target.value)}
        />
        <TextField
          id="outlined-basic"
          value={position}
          label={t('position')}
          variant="outlined"
          className="my-4 w-full"
          onChange={(ev) => setPosition(ev.target.value)}
        />

        <div className="flex w-full flex-row gap-2 pt-10">
          <Button disabled={!id || !position } onClick={doSave} className="border-solid border-blue-500 bg-blue-500 text-white hover:border hover:text-blue-500">
            {t('save_tag')}
          </Button>

          <Button className="border border-solid border-blue-500" onClick={() => router.back()}>
            {t('cancel_tag')}
          </Button>
        </div>
      </div>
    </>
  );
}

export default withSnackbar(CreateRanking);