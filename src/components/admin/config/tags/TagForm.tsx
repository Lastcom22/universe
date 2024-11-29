/* eslint-disable @typescript-eslint/no-misused-promises */
/* eslint-disable @typescript-eslint/no-non-null-assertion */
import { useState } from 'react';
import { useRouter } from 'next/router';
import { type Tags } from '@prisma/client';
import { useTranslations } from 'next-intl';
import { Button, InputAdornment, TextField } from '@mui/material';

import ArticleWithTitle from '@/components/ui-component/ArticleWithTitle';
import { api } from '@/utils/api';
import withSnackbar, { type WithSnackbarProps } from '@/hoc/withSnackbar';


type TagFormProps = {
  mode: 'create' | 'update';
  tag?: Tags;
  toggleToast: (message: string) => void;
} & WithSnackbarProps;

const TagForm = ({ mode, tag, toggleToast }: TagFormProps) => {
  const router = useRouter();
  const t = useTranslations('AdminConfig');
  const [name, setName] = useState(tag?.name ?? '');
  const [color, setColor] = useState(tag?.color ? tag.color.replace('#', '') : '');

  const createMutation = api.tag.create.useMutation();
  const updateMutation = api.tag.update.useMutation();

  const doSave = async () => {
    if (!name || !color) {
      toggleToast(t('create_tag_error'));
      return;
    }

    try {
      if (mode === 'create') {
        await createMutation.mutateAsync({
          name,
          color: `#${color}`
        });
      } else if (mode === 'update') {
        await updateMutation.mutateAsync({
          id: tag!.id,
          name,
          color: `#${color}`
        });
      }

      router.back();
    } catch (err: unknown) {
      console.error(err);
      toggleToast(mode === 'create' ? t('create_tag_error') : t('update_tag_error'));
    }
  };

  return (
    <div className="w-full bg-white px-5 py-10 shadow shadow-gray-400 sm:w-4/6">
      <ArticleWithTitle title={t(mode === 'create' ? 'add_tag' : 'update_tag')} />
      <TextField
        id="outlined-basic"
        value={name}
        label={t('name_tag')}
        variant="outlined"
        className="my-4 w-full"
        onChange={(ev) => setName(ev.target.value)}
      />
      <TextField
        id="outlined-basic"
        value={color}
        label={t('color_tag')}
        variant="outlined"
        className="my-4 w-full"
        onChange={(ev) => setColor(ev.target.value.replace('#', ''))}
        InputProps={{
          startAdornment: <InputAdornment position="start">#</InputAdornment>,
          endAdornment: (
            <InputAdornment position="end">
              <div className={`h-4 w-4`} style={{ background: `#${color}` }}>
                &nbsp;
              </div>
            </InputAdornment>
          )
        }}
      />

      <div className="flex w-full flex-row gap-2 pt-10">
        <Button onClick={doSave} className="border-solid border-blue-500 bg-blue-500 text-white hover:border hover:bg-blue-800">
          {t('save_tag')}
        </Button>

        <Button className="border border-solid border-blue-500" onClick={() => router.back()}>
          {t('cancel_tag')}
        </Button>
      </div>
    </div>
  );
};

export default withSnackbar(TagForm);
