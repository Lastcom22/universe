/* eslint-disable @typescript-eslint/no-unsafe-member-access */
import { Button } from '@mui/material';
import { api } from '@/utils/api';
import { Checkbox, FormControlLabel, InputAdornment, TextField } from '@mui/material';
import { useTranslations } from 'next-intl';
import { CircularProgress} from '@mui/material';
import { useRouter } from 'next/router';
import React, { useState, type BaseSyntheticEvent, useMemo } from 'react';
import withUploadFile, { type WithUploadFileProps } from '@/hof/withUploadFile';
import withSnackbar, { type WithSnackbarProps } from '@/hoc/withSnackbar';
import TextFieldWithTitle from '@/components/ui-component/TextFieldWithTitle';
import FlashMessage from '@/utils/flash-messages/messages';

const CreatePage = ({ toggleToast, uploadFn }: WithSnackbarProps & WithUploadFileProps) => {
  const t = useTranslations('AdminCategories');
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [contestExclusive, setContestExclusive] = useState(false);
  const [roomExclusive, setRoomExclusive] = useState(false);
  const [selectable, setSelectable] = useState(false);
  const [image, setImage] = useState<File[]>([]);
  const [title, setTitle] = useState('');
  const [color, setColor] = useState('');
  const [openFlash, setOpenFlash] = useState(false);

  const saveFn = api.category.create.useMutation();

  useMemo(() => {
    if (openFlash) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, [openFlash]);

  const doSave = async () => {
    if(!title || !color || image.length === 0){
      setOpenFlash(true);
      return;
    }
    setLoading(true);
    let imageUrl = '';
    let withImageSuccess = true;

    if (image && image.length > 0) {
      imageUrl =
        (
          await uploadFn(image, () => {
            withImageSuccess = false;
            setLoading(false)
            toggleToast(t('upload_image_error'));
          })
        )[0] ?? '';
    }

    if (withImageSuccess) {
      saveFn
        .mutateAsync({
          title,
          color: `#${color}`,
          contestExclusive,
          roomExclusive,
          selectable,
          image: imageUrl
        })
        .then(() => {
          router.back();
        })
        .catch((err) => {
          console.error(err);
        })
        .finally(() => {
          setLoading(false);
        });
    } else {
      setLoading(false);
    }
  };

  const onImageUpload = (e: BaseSyntheticEvent) => {
    const value = e.target.files as FileList;

    if (!value) return;

    const fileList = Array.from(value);
    setImage(fileList);
  };

  return (
    <>
      <div className="flex justify-center items-center w-full">
        <div className="flex h-full flex-col min-h-fit sm:gap-4 bg-white py-12 px-5 sm:w-1/3 justify-center">
        {openFlash && <FlashMessage onClose={() => setOpenFlash(false)} open message={t('flashMessage.title')} />}
          <TextField
            id="outlined-basic"
            value={title}
            label={t('title')}
            variant="outlined"
            className="my-4 w-full"
            onChange={(ev) => setTitle(ev.target.value)}
          />
          <TextField
            id="outlined-basic"
            value={color}
            label={t('color')}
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
          <TextFieldWithTitle
            title={t('image')}
            required={false}
            id="input-file-image-room"
            type={'file'}
            onChange={onImageUpload}
            inputProps={{ multiple: false, accept: ['image/*'] }}
          />
          <FormControlLabel control={<Checkbox checked={contestExclusive} onChange={(_, checked) => setContestExclusive(checked)} />} label={t("contest_exclusive")} />
          <FormControlLabel control={<Checkbox checked={roomExclusive} onChange={(_, checked) => setRoomExclusive(checked)} />} label={t("room_exclusive")} />
          <FormControlLabel control={<Checkbox checked={selectable} onChange={(_, checked) => setSelectable(checked)} />} label={t("selectable")} />
          <Button disabled={loading} className="border border-solid border-blue-500" onClick={() => { doSave().catch((err) => console.log(err)) }}>{t('add')}</Button>
        </div>
      </div>
      {loading && (
        <div className="fixed left-0 top-0 z-50 flex h-full w-full items-center justify-center bg-black bg-opacity-25">
          <CircularProgress className="text-secondary" />
        </div>
      )}
    </>
  );
};

export default withSnackbar(withUploadFile(CreatePage));