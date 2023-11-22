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

const ProfileConfig = ({ user, uploadFn }: { user?: User & { details: UserDetails | null } } & WithUploadFileProps) => {
  const t = useTranslations('Edit');
  const [bio, setBio] = useState<string>(user?.details?.bio ?? '');
  const [web, setWeb] = useState<string>(user?.details?.web ?? '');
  const [isValidURL, setIsValidURL] = useState(true);
  const [loading, setLoading] = useState(false);
  const [imageFile, setImageFile] = useState<File[] | null>(null);
  const router = useRouter();

  const update = api.userDetails.update.useMutation();

  const doSave = async () => {
    setLoading(true);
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

      processedFile.path =
        (
          await uploadFn(imageFile, () => {
            withImage = false;
          })
        )[0] ?? '';
    }

    if(!user?.id) return

    const urlPattern = new RegExp('^(ftp|http|https):\/\/[^ "]+$');

    if (urlPattern.test(web)) {
      setIsValidURL(true);
    } else {
      setIsValidURL(false);
      setLoading(false);
      return;
    }

    update
      .mutateAsync({
        id: user.id,
        bio,
        web,
        image: withImage ? processedFile.path : undefined
      })
      .then(() => {
        router.reload();
      })
      .catch((err) => {
        console.error(err);
      });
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
            <TextField label={t('web')} error={!isValidURL} value={web} onChange={(ev) => setWeb(ev.target.value)} />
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

export default withUploadFile(ProfileConfig);
