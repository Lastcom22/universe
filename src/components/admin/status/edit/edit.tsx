/* eslint-disable @typescript-eslint/no-unsafe-member-access */
import { Button, FormControl, MenuItem, Select } from '@mui/material';
import { api } from '@/utils/api';
import { Checkbox, FormControlLabel, TextField } from '@mui/material';
import { useTranslations } from 'next-intl';
import { CircularProgress } from '@mui/material';
import { useRouter } from 'next/router';
import React, { useState, useMemo, type BaseSyntheticEvent, useRef } from 'react';
import withUploadFile, { type WithUploadFileProps } from '@/hof/withUploadFile';
import withSnackbar, { type WithSnackbarProps } from '@/hoc/withSnackbar';
import TitleRequired from '@/components/ui-component/TitleRequired';
import { type statusAndGroup } from '@/pages/admin/status/[id]/edit';
import InputFieldWithTitle from '@/components/ui-component/InputFieldWithTitle';
import ModalConfirmationDelete from '@/components/ui-component/ModalConfirmationDelete';
import FlashMessage from '@/utils/flash-messages/messages';

const EditStatus = ({ status, toggleToast, uploadFn }: { status: statusAndGroup } & WithSnackbarProps & WithUploadFileProps) => {
  const t = useTranslations('AdminStatus');
  const [openFlash, setOpenFlash] = useState(false);
  const dialogRef = useRef();

  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [vote, setVote] = useState(status.vote);
  const [comment, setComment] = useState(status.comment);
  const [contribute, setContribute] = useState(status.contribute);
  const [edit, setEdit] = useState(status.edit);

  const [image, setImage] = useState<File[]>([]);
  const [title, setTitle] = useState(status.name);
  const [order, setOrder] = useState(status.order);

  const [imagePath, setImagePath] = useState<string>('');

  const [open, setOpen] = useState(false);

  const [uploadedImages, setUploadedImages] = useState<string[]>([...(status.image ? [status.image] : [])]);

  const [cycleGroup, setCycleGroup] = useState(status.LifeCycleGroupId);

  useMemo(() => {
    if (openFlash) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, [openFlash]);

  const { data: cycleLifeGroup, isLoading } = api.lifeCycleGroup.getAll.useQuery();

  const Update = api.lifeCycle.update.useMutation();

  const doSave = async () => {
    if (!title || !order || !cycleGroup) {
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
            toggleToast(t('upload_image_error'));
          })
        )[0] ?? '';
    }

    if (withImageSuccess) {
      Update
        .mutateAsync({
          id: status.id,
          title,
          Comment: comment,
          contribute,
          edit,
          order,
          vote,
          LifeCycleGroupId: cycleGroup,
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

  if (isLoading) {
    return <>....</>;
  }

  const deleteImage = () => {
    setUploadedImages((prev) => {
      return prev.filter((it) => it !== imagePath);
    });
    setOpen(false);
  };

  const onImageUpload = (e: BaseSyntheticEvent) => {
    const value = e.target.files as FileList;

    if (!value) return;

    const fileList = Array.from(value);
    setImage(fileList);
    // Display the new and old images
    const urlPromises = fileList.map((file) => {
      return new Promise((res) => {
        const reader = new FileReader();
        reader.readAsDataURL(file);
        reader.onload = () => {
          res(reader?.result);
        };
      });
    });
    Promise.all(urlPromises)
      .then((value) => {
        setUploadedImages((prev) => {
          return [...prev, ...(value as string[])];
        });
      })
      .catch((err) => console.log(err));
  };

  const removeImgCallback = (imagePath: string) => {
    setOpen(true);
    setImagePath(imagePath);
  };

  const handleClose = () => {
    setOpen(false);
  };

  return (
    <>
      <div className="flex w-full items-center justify-center">
        <ModalConfirmationDelete
          ref={dialogRef}
          open={open}
          closeModal={handleClose}
          onConfirm={deleteImage}
          messageDialog={t('modalDelete.messageDialog')}
          textButton={t('modalDelete.textButton')}
        />
        <div className="flex h-full min-h-fit flex-col justify-center bg-white px-5 py-12 sm:w-2/3 sm:gap-4">
        {openFlash && <FlashMessage setOpenFlash={setOpenFlash} open severity="error" title={t('flashMessage.title')} />}
          <h2 className="my-3">{t('createStatus')}</h2>
          <TitleRequired id={'name'} title={t('name')} required noneMargin />
          <TextField
            id="outlined-basic"
            value={title}
            label={t('name')}
            variant="outlined"
            className="w-full"
            onChange={(ev) => setTitle(ev.target.value)}
          />
          <TitleRequired id={'order'} title={t('order')} required noneMargin />
          <TextField
            id="outlined-basic"
            value={order}
            type="number"
            variant="outlined"
            className=" w-full"
            onChange={(ev) => setOrder(parseInt(ev.target.value))}
          />

          <InputFieldWithTitle
            title={t('image')}
            required={false}
            id="input-file-image-status"
            subtitle={t('detailsImage')}
            type={'file'}
            onChange={onImageUpload}
            inputProps={{ multiple: false, accept: ['image/*'] }}
            images={uploadedImages}
            removeImgCallback={removeImgCallback}
          />

          <FormControl fullWidth>
            <TitleRequired id={'cycleLife'} title={t('CycleGroup')} required />
            <Select
              labelId={`status-label`}
              id={'status'}
              value={cycleGroup}
              label={t('CycleGroup')}
              onChange={(ev) => {
                setCycleGroup(ev.target.value);
              }}
            >
              {cycleLifeGroup?.map((item) => {
                return (
                  <MenuItem key={item.id} value={item.id}>
                    {item.name}
                  </MenuItem>
                );
              })}
            </Select>
          </FormControl>
          <div className="my-4 flex flex-col">
            <TitleRequired id={'Permisos'} title={t('permissions')} required />
            <FormControlLabel control={<Checkbox checked={vote} onChange={(_, checked) => setVote(checked)} />} label={t('vote')} />
            <FormControlLabel
              control={<Checkbox checked={comment} onChange={(_, checked) => setComment(checked)} />}
              label={t('comment')}
            />
            <FormControlLabel
              control={<Checkbox checked={contribute} onChange={(_, checked) => setContribute(checked)} />}
              label={t('contribute')}
            />
            <FormControlLabel control={<Checkbox checked={edit} onChange={(_, checked) => setEdit(checked)} />} label={t('edit')} />
          </div>
          <div className="flex justify-end gap-4">
            <Button disabled={loading} className="border border-solid border-blue-500" onClick={() => router.back()}>
              {t('cancel')}
            </Button>
            <Button
              disabled={loading}
              variant="contained"
              className="bg-blue-500 text-white hover:bg-blue-800"
              onClick={() => {
                doSave().catch((err) => console.log(err));
              }}
            >
              {t('update')}
            </Button>
          </div>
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

export default withSnackbar(withUploadFile(EditStatus));
