import withUploadFile, { type WithUploadFileProps } from '@/hof/withUploadFile';
import { api } from '@/utils/api';
import { TextField } from '@mui/material';
import type { User, UserDetails } from '@prisma/client';
import { useTranslations } from 'next-intl';
import { useRouter } from 'next/router';
import { type ChangeEvent, useState } from 'react';
import Button from '../ui-component/Button';
import Loader from '../ui-component/Loader';
import TextFieldWithTitle from '../ui-component/TextFieldWithTitle';
import withSnackbar, { type WithSnackbarProps } from '@/hoc/withSnackbar';

const ProfileConfig = ({ user, toggleToast, uploadFn }: { user?: User & { details: UserDetails | null } } & WithSnackbarProps & WithUploadFileProps) => {
  const t = useTranslations('Edit');
  const [bio, setBio] = useState<string>(user?.details?.bio ?? '');
  const [web, setWeb] = useState<string>(user?.details?.web ?? '');
  const [loading, setLoading] = useState(false);
  const [imageFile, setImageFile] = useState<File[] | null>(null);
  const router = useRouter();

  const update = api.userDetails.update.useMutation();

  const doSave = async () => {
    setLoading(true);

    let webFormat = web;

    const processedFile = {
      path: '',
      name: '',
      size: '',
      type: ''
    };
    let withImage = true;

    if (imageFile && imageFile.length > 0) {
      processedFile.name = imageFile[0]?.name ?? '';
      processedFile.size = `${imageFile[0]?.size ?? ''}`;
      processedFile.type = imageFile[0]?.type ?? '';
    
      const result = await uploadFn(imageFile, () => {
        withImage = false;
        setLoading(false);
        toggleToast(t('upload_image_error'));
      });
    
      processedFile.path = Array.isArray(result) && result.length > 0 ? result[0] ?? '' : '';
    }

    if (!user?.id) return;

    const urlPattern = web.includes('http');

    if (!urlPattern && web) {
      webFormat = `https://${web}`;
    }

    if(withImage) {
      update
      .mutateAsync({
        id: user.id,
        bio,
        web: webFormat,
        image: withImage ? processedFile.path : undefined
      })
      .then(() => {
        router.reload();
      })
      .catch((err) => {
        console.error(err);
      });
    }
  };

  const onfileUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const value = e.target.files as FileList;

    if (!value) return;

    const fileList = Array.from(value);
    setImageFile(fileList);
  };

  if (!user) {
    return null;
  }

  return (
    <>
      {loading && <Loader />}
      {!loading && (
        <>
          <div className="flex flex-col gap-5">
            <TextField label={t('bio')} value={bio} onChange={(ev) => setBio(ev.target.value)} />
            <TextField label={t('web')} value={web} onChange={(ev) => setWeb(ev.target.value)} />
            <div>
              <p>{t('profile_image')}</p>
              <TextFieldWithTitle
                id="profile-image"
                inputProps={{
                  multiple: false,
                  accept: ['image']
                }}
                onChange={onfileUpload}
                type={'file'}
              />
            </div>
            <div className="flex w-full justify-end">
              <Button label={t('save')} onClick={() => void doSave()} />
            </div>
          </div>
        </>
      )}
    </>
  );
};

export default withSnackbar(withUploadFile(ProfileConfig));
