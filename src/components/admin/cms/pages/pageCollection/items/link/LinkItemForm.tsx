/* eslint-disable @typescript-eslint/no-misused-promises */
/* eslint-disable @typescript-eslint/no-non-null-assertion */
/* eslint-disable react-hooks/exhaustive-deps */
import React, { useState, useEffect, useMemo, useRef } from 'react';
import { InputLabel, Button, FormGroup, FormControlLabel, Checkbox, CircularProgress, TextField } from '@mui/material';
import { useTranslations } from 'next-intl';
import { useRouter } from 'next/router';

import { type SelectInput } from '@/components/ui-component/SelectWithTitle';
import { api } from '@/utils/api';
import TabPanel from '@/components/ui-component/TabPanel';
import withLanguage, { type WithLanguageProps } from '@/hof/withLanguage';
import withUploadFile, { type WithUploadFileProps } from '@/hof/withUploadFile';
import ArticleWithTitle from '@/components/ui-component/ArticleWithTitle';
import ModalConfirmationDelete from '@/components/ui-component/ModalConfirmationDelete';
import InputFieldWithTitle from '@/components/ui-component/InputFieldWithTitle';
import FlashMessage from '@/utils/flash-messages/messages';
import withSnackbar, { type WithSnackbarProps } from '@/hoc/withSnackbar';
import LanguageTabs from '@/components/ui-component/LanguageTabs';
import { type ItemsCollectionFull } from '@/pages/admin/cms/update/[id]/UpdateItems';
import LinkItemInfo, { type LanguageInputInfo } from './LinkItemInfo';

const LinkItemForm = ({
  mode,
  item,
  idPage,
  getLanguageId,
  toggleToast,
  uploadFn
}: {
  mode: 'create' | 'edit';
  item?: ItemsCollectionFull;
  idPage?: string;
} & WithLanguageProps &
  WithSnackbarProps &
  WithUploadFileProps) => {
  const t = useTranslations('AdminCms.page_directoryAndCollection');
  const dialogRef = useRef();
  const router = useRouter();

  const [position, setPosition] = useState(item?.position ?? 0);
  const [newWindows, setNewWindows] = useState(item?.openNewPage ?? false);
  const [imagePath, setImagePath] = useState<string>('');
  const [uploadedImages, setUploadedImages] = useState<string[]>([...(item?.image ? [item.image] : [])]);
  const [imagen, setImagen] = useState<File[]>([]);
  const [open, setOpen] = useState(false);
  const [openFlash, setOpenFlash] = useState(false);
  const [loading, setLoading] = useState(false);
  const [value, setValue] = useState(0);

  const languageId = getLanguageId();
  const { data: languageData } = api.language.getAll.useQuery();

  const [languageInputs, setLanguageInputs] = useState<LanguageInputInfo[]>(
    item?.translations.map((info) => ({
      languageId: info.langId,
      info: { name: info.title, description: info.body, link: info.url ?? '' }
    })) ?? ([] as LanguageInputInfo[])
  );

  const [languageIds, setLanguageIds] = useState<string[]>(item?.translations.map((x) => x.langId) ?? [languageId]);

  const languageOptions = useMemo(() => {
    return (
      languageData?.reduce((acc, elem) => {
        return [...acc, ...(languageIds.includes(elem.id) ? [] : [{ value: elem.id, text: elem.name }])];
      }, [] as SelectInput[]) ?? []
    );
  }, [languageData, languageIds]);

  const manageLanguageInputs = ({
    langId,
    name,
    description,
    link
  }: {
    langId: string;
    name?: string;
    description?: string;
    link?: string;
  }) => {
    const langInputIndex = languageInputs.findIndex((lang) => lang.languageId === langId);

    if (langInputIndex === -1) {
      setLanguageInputs((prev) => [...prev, { languageId: langId, info: { name, description, link } }]);
    } else {
      const newInputs = [...languageInputs];
      newInputs[langInputIndex] = {
        languageId: langId,
        info: {
          name: name ?? newInputs[langInputIndex]?.info.name,
          description: description ?? newInputs[langInputIndex]?.info.description,
          link: link ?? newInputs[langInputIndex]?.info.link
        }
      };
      setLanguageInputs(newInputs);
    }
  };

  const removeLanguage = (id: string) => {
    setValue(value - 1);
    setLanguageIds((prev) => prev.filter((x) => x !== id));
    setLanguageInputs((prev) => prev.filter((x) => x.languageId !== id));
  };

  const createItem = api.pages.addItemCollection.useMutation();
  const updateItem = api.pages.updateItemCollection.useMutation();

  const handleClick = async () => {
    if (
      languageInputs.length === 0 ||
      languageInputs.some(
        (input) => !input?.info.name || !input?.info.description || !input?.info.link || input?.info.description === '<p><br></p>'
      )
    ) {
      setOpenFlash(true);
      return;
    }
    setLoading(true);

    let imageUrl = '';
    let withImageSuccess = true;

    if (imagen.length > 0) {
      const result = await uploadFn(imagen, () => {
        withImageSuccess = false;
        setLoading(false);
        toggleToast(t('upload_image_error'));
      });

      imageUrl = Array.isArray(result) && result.length > 0 ? result[0] ?? '' : '';
    }

    if (withImageSuccess) {
      try {
        if (mode === 'create') {
          await createItem.mutateAsync({
            pageId: idPage!,
            position,
            image: imageUrl,
            openNewPage: newWindows,
            type: 'LINK',
            translations: languageInputs
          });
        } else if (mode === 'edit') {
          await updateItem.mutateAsync({
            id: item!.id,
            image: imageUrl,
            deleteImage: !uploadedImages.length,
            position,
            openNewPage: newWindows,
            type: 'LINK',
            translations: languageInputs
          });
        }
        toggleToast('Success!', 'success');
        router.back();
      } catch (err: unknown) {
        if (err instanceof Error) {
          toggleToast(err.message);
        } else {
          toggleToast('An unknown error occurred');
        }
      } finally {
        setLoading(false);
      }
    }
  };

  const removeImgCallback = (path: string) => {
    setOpen(true);
    setImagePath(path);
  };

  const handleClose = () => setOpen(false);

  const deleteImage = () => {
    setUploadedImages((prev) => prev.filter((it) => it !== imagePath));
    setOpen(false);
  };

  const onImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.files as FileList;
    if (!value) return;
    const fileList = Array.from(value);
    setImagen(fileList);
    const urlPromises = fileList.map((file) => {
      return new Promise((res) => {
        const reader = new FileReader();
        reader.readAsDataURL(file);
        reader.onload = () => res(reader?.result);
      });
    });
    Promise.all(urlPromises)
      .then((value) => {
        setUploadedImages((prev) => [...prev, ...(value as string[])]);
      })
      .catch((err) => console.error(err));
  };

  useMemo(() => {
    if (openFlash) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, [openFlash]);

  useEffect(() => {
    if (!languageIds.includes(languageId)) {
      setLanguageIds((prev) => [...prev, languageId]);
    }
  }, [languageId]);

  return (
    <>
      <ModalConfirmationDelete
        ref={dialogRef}
        open={open}
        closeModal={handleClose}
        onConfirm={deleteImage}
        messageDialog={t('modalDelete.messageDialog')}
        textButton={t('modalDelete.textButton')}
      />
      <div className="w-full bg-white px-5 py-10 shadow shadow-gray-400">
        {openFlash && <FlashMessage onClose={() => setOpenFlash(false)} open message={t('flashMessage.title')} />}
        <ArticleWithTitle title={mode === 'create' ? t('add_link') : t('update_link')} />
        <LanguageTabs
          languageData={languageData}
          languageIds={languageIds}
          languageId={languageId}
          languageOptions={languageOptions}
          value={value}
          setValue={setValue}
          removeLanguage={removeLanguage}
          setLanguageIds={setLanguageIds}
        />
        {languageData
          ?.filter((x) => languageIds.includes(x.id))
          .map((lang, i) => (
            <TabPanel value={value} index={i} key={lang.abbreviation} className="mb-5">
              <InputLabel>{lang.name}</InputLabel>
              <LinkItemInfo
                language={lang}
                manageValues={manageLanguageInputs}
                languageInfo={languageInputs.find((x) => x.languageId === lang.id)}
              />
            </TabPanel>
          ))}
        <TextField
          value={position}
          label={t('menu-item-position')}
          variant="outlined"
          type="number"
          className="my-4 w-full"
          onChange={(ev) => setPosition(parseInt(ev.target.value))}
        />
        <InputFieldWithTitle
          title={t('menu-item-image')}
          required={false}
          id="input-file-image-room"
          type="file"
          onChange={onImageUpload}
          inputProps={{ multiple: false, accept: ['image/*'] }}
          subtitle={t('subtitleimagen')}
          images={uploadedImages}
          removeImgCallback={removeImgCallback}
        />
        <FormGroup>
          <FormControlLabel
            control={<Checkbox checked={newWindows} onChange={(e) => setNewWindows(e.target.checked)} />}
            label={'Abrir en otra nueva ventana?'}
          />
        </FormGroup>
        <div className="flex w-full flex-row gap-2 pt-10">
          <Button onClick={handleClick} className="border-solid border-blue-500 bg-blue-500 text-white hover:border hover:bg-blue-900">
            {t('addPage')}
          </Button>
          <Button className="border border-solid border-blue-500" onClick={() => router.back()}>
            {t('cancel')}
          </Button>
        </div>
        {loading && (
          <div className="fixed left-0 top-0 z-50 flex h-full w-full items-center justify-center bg-black bg-opacity-25">
            <CircularProgress className="text-secondary" />
          </div>
        )}
      </div>
    </>
  );
};

export default withSnackbar(withLanguage(withUploadFile(LinkItemForm)));
