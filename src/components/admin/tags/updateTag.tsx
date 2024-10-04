import { useState } from 'react';
import ArticleWithTitle from '@/components/ui-component/ArticleWithTitle';
import { useTranslations } from 'next-intl';
import { Button, InputAdornment, TextField } from '@mui/material';
import { api } from '@/utils/api';
import { useRouter } from 'next/router';
import withSnackbar, { type WithSnackbarProps } from '@/hoc/withSnackbar';
import { type Tags } from '@prisma/client';

const UpdateTag = ({ toggleToast, tag }: { tag: Tags } & WithSnackbarProps) => {
  const router = useRouter();
  const t = useTranslations('AdminConfig');
  const [name, setName] = useState(tag.name ?? '');
  const [color, setColor] = useState(tag.color ? tag.color.replace('#', '') : '');

  const update = api.tag.update.useMutation();

  const doSave = () => {
    update
      .mutateAsync({
        id: tag.id,
        name,
        color: `#${color}`
      })
      .then(() => {
        router.back();
      })
      .catch((err) => {
        toggleToast(t('create_tag_error'));
        console.error(err);
      });
  };

  return (
    <>
      <div className="w-full bg-white px-5 pb-10 pt-10 shadow shadow-gray-400 sm:w-4/6">
        <ArticleWithTitle title={t('update_tag')} />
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
                <div className={`h-4 w-4 bg-[#${color}]`} style={{ background: `#${color}` }}>
                  &nbsp;
                </div>
              </InputAdornment>
            )
          }}
        />

        <div className="flex w-full flex-row gap-2 pt-10">
          <Button
            disabled={!name || !color}
            onClick={doSave}
            className="border-solid border-blue-500 bg-blue-500 text-white hover:border hover:bg-blue-800"
          >
            {t('save_tag')}
          </Button>

          <Button className="border border-solid border-blue-500" onClick={() => router.back()}>
            {t('cancel_tag')}
          </Button>
        </div>
      </div>
    </>
  );
};

export default withSnackbar(UpdateTag);
