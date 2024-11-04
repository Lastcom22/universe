/* eslint-disable @typescript-eslint/no-misused-promises */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
import Button from '@/components/ui-component/Button';
import { CircularProgress} from '@mui/material';
import { api } from '@/utils/api';
import { useTranslations } from 'next-intl';
import { useMemo, useState } from 'react';
import type { Category } from '@prisma/client';
import { useRouter } from 'next/router';
import TextEntry from '@/components/ui-component/Admin/TextEntry';
import CheckboxEntry from '@/components/ui-component/Admin/CheckboxEntry';
import withUploadFile, { type WithUploadFileProps } from '@/hof/withUploadFile';
import withSnackbar, { type WithSnackbarProps } from '@/hoc/withSnackbar';
import TextFieldWithTitle from '@/components/ui-component/TextFieldWithTitle';
import type { BaseSyntheticEvent } from 'react';
import FlashMessage from '@/utils/flash-messages/messages';

const AdminViewCategory = ({ category, toggleToast, uploadFn }: { category: Category } & WithSnackbarProps & WithUploadFileProps) => {
  const t = useTranslations('AdminCategories');
  const [isUpdating, setIsUpdating] = useState(false);
  const router = useRouter();

  const [loading, setLoading] = useState(false);
  const [name, setName] = useState(category.name);
  const [color, setColor] = useState(category.color);
  const [contestExclusive, setContestExclusive] = useState(category.contestExclusive);
  const [roomExclusive, setRoomExclusive] = useState(category.roomExclusive);
  const [selectable, setSelectable] = useState(category.selectable);
  const [image, setImage] = useState<File[]>([]);
  const [openFlash, setOpenFlash] = useState(false);

  const update = api.category.update.useMutation();

  useMemo(() => {
    if (openFlash) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, [openFlash]);

  const save = async () => {
    if(!name || !color){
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
      update
        .mutateAsync({
          id: category.id,
          name,
          color,
          contestExclusive,
          roomExclusive,
          selectable,
          image: imageUrl ?? null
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
      <div className="flex w-full justify-end gap-2">
        {!isUpdating ? (
          <Button
            label={t('edit')}
            disabled={loading}
            onClick={() => {
              setIsUpdating(true);
            }}
          />
        ) : (
          <Button label={t('save')} onClick={() => save().catch((err) => console.log(err))} />
        )}
      </div>
      <div className="w-full rounded bg-white p-5 shadow-md">
      {openFlash && <FlashMessage onClose={() => setOpenFlash(false)} open message={t('flashMessage.title')} />}
      <div className='my-2'>
        <TextEntry label="title" value={name} namespace={'AdminCategories'} editing={isUpdating} setData={(val) => setName(val)} />
        </div>
        <TextEntry label="color" value={color} namespace={'AdminCategories'} editing={isUpdating} setData={(val) => setColor(val)} />
        <CheckboxEntry
          editing={isUpdating}
          namespace={'AdminCategories'}
          label="contest_exclusive"
          value={contestExclusive}
          setData={(val: boolean) => setContestExclusive(val)}
        />
        <CheckboxEntry
          editing={isUpdating}
          namespace={'AdminCategories'}
          label="room_exclusive"
          value={roomExclusive}
          setData={(val: boolean) => setRoomExclusive(val)}
        />
        <CheckboxEntry
          editing={isUpdating}
          namespace={'AdminCategories'}
          label="selectable"
          value={selectable}
          setData={(val: boolean) => setSelectable(val)}
        />
        <div className=''>
          <TextFieldWithTitle
            title={t('image')}
            required={false}
            id="input-file-image-room"
            type={'file'}
            onChange={onImageUpload}
            inputProps={{ multiple: false, accept: ['image/*'] }}
          /></div>
      </div>
      {loading && (
        <div className="fixed left-0 top-0 z-50 flex h-full w-full items-center justify-center bg-black bg-opacity-25">
          <CircularProgress className="text-secondary" />
        </div>
      )}
    </>
  );
};

export default withSnackbar(withUploadFile(AdminViewCategory));
