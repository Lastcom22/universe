/* eslint-disable react-hooks/exhaustive-deps */
/* eslint-disable @typescript-eslint/no-misused-promises */
/* eslint-disable @typescript-eslint/no-non-null-assertion */
/* eslint-disable @typescript-eslint/no-floating-promises */
import React, { useState, useEffect, useRef, useMemo } from 'react';
import { useTranslations } from 'next-intl';
import { useRouter } from 'next/router';

import SelectWithTitle, { type SelectInput } from '@/components/ui-component/SelectWithTitle';
import { api } from '@/utils/api';
import { InputLabel, Button, CircularProgress, TextField } from '@mui/material';
import TabPanel from '@/components/ui-component/TabPanel';
import withLanguage, { type WithLanguageProps } from '@/hof/withLanguage';
import FormGroup from '@mui/material/FormGroup';
import FormControlLabel from '@mui/material/FormControlLabel';
import Checkbox from '@mui/material/Checkbox';
import withUploadFile, { type WithUploadFileProps } from '@/hof/withUploadFile';
import ArticleWithTitle from '@/components/ui-component/ArticleWithTitle';
import type { Language, pageToLanguage } from '@prisma/client';
import InputFieldWithTitle from '@/components/ui-component/InputFieldWithTitle';
import ModalConfirmationDelete from '@/components/ui-component/ModalConfirmationDelete';
import useLocalizeOrDefault from '@/hooks/useLocalizeOrDefault';
import FlashMessage from '@/utils/flash-messages/messages';
import withSnackbar, { type WithSnackbarProps } from '@/hoc/withSnackbar';
import LanguageTabs from '@/components/ui-component/LanguageTabs';
import { type IPageFull } from '@/pages/admin/cms/update/[id]';
import PageCollectionInfo, { type LanguageInputInfo } from './PageCollectionInfo';

const PageCollectionForm = ({
  mode,
  page,
  getLanguageId,
  toggleToast,
  uploadFn
}: {
  mode: 'create' | 'edit';
  page?: IPageFull;
} & WithLanguageProps &
  WithSnackbarProps &
  WithUploadFileProps) => {
  const t = useTranslations('AdminCms.page_directoryAndCollection');
  const router = useRouter();
  const languageId = getLanguageId();
  const dialogRef = useRef();
  const translate = useLocalizeOrDefault();

  const [slug, setSlug] = useState(page?.path ?? '');
  const [imagePath, setImagePath] = useState<string>('');
  const [open, setOpen] = useState(false);
  const [imagen, setImagen] = useState<File[]>([]);
  const [uploadedImages, setUploadedImages] = useState<string[]>([...(page?.image ? [page.image] : [])]);
  const [openFlash, setOpenFlash] = useState(false);
  const [value, setValue] = useState(0);
  const [loading, setLoading] = useState(false);
  const [position, setPosition] = useState(page?.position ?? 0);
  const [nestedElement, setNestedElement] = useState(page?.directory[0]?.pageColletionId ?? '');
  const [menuShow, setMenuShow] = useState<boolean>(page?.menu ?? false);
  const [emailShow, setEmailShow] = useState<boolean>(page?.email ?? false);

  const { data: PageData } = api.pages.getAllDirectory.useQuery();
  const { data: languageData } = api.language.getAll.useQuery();

  const [languageInputs, setLanguageInputs] = useState<LanguageInputInfo[]>(
    page?.pageInfo.map((info) => ({
      languageId: info.languageId,
      info: { name: info.name, description: info.description }
    })) ?? ([] as LanguageInputInfo[])
  );

  const [languageIds, setLanguageIds] = useState<string[]>([...(page?.pageInfo?.map((x) => x.languageId) || [])]);

  const languageOptions = useMemo(() => {
    return (
      languageData?.reduce((acc, elem) => {
        return [...acc, ...(languageIds.includes(elem.id) ? [] : [{ value: elem.id, text: elem.name }])];
      }, [] as SelectInput[]) ?? []
    );
  }, [languageData, languageIds]);

  useEffect(() => {
    setLanguageIds((prev) => [...prev, languageId]);
  }, [languageId]);

  const manageLanguageInputs = ({ langId, name, description }: { langId: string; name?: string; description?: string }) => {
    const langInputIndex = languageInputs.findIndex((lang) => lang.languageId === langId);

    if (langInputIndex === -1) {
      setLanguageInputs((prev) => [...prev, { languageId: langId, info: { name, description } }]);
    } else {
      const newInputs = [...languageInputs];
      newInputs[langInputIndex] = {
        languageId: langId,
        info: {
          name: name ?? languageInputs[langInputIndex]?.info.name,
          description: description ?? languageInputs[langInputIndex]?.info.description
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

  const createPage = api.pages.create.useMutation();
  const updatePage = api.pages.UpdatePage.useMutation();

  const handleClick = async () => {
    if (
      languageInputs.length === 0 ||
      languageInputs.some((input) => !input?.info.name || !input?.info.description || input?.info.description === '<p><br></p>') ||
      !slug
    ) {
      setOpenFlash(true);
      return;
    }
    setLoading(true);

    let imageUrl = '';
    let withImageSuccess = true;

    if (imagen && imagen.length > 0) {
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
          await createPage.mutateAsync({
            title: 'COLLECTION',
            pageInfo: languageInputs,
            type: 'COLLECTION',
            image: imageUrl,
            path: slug,
            position: position,
            directoryId: nestedElement,
            menu: menuShow,
            email: emailShow
          });
        } else if (mode === 'edit') {
          await updatePage.mutateAsync({
            pageId: page!.id,
            title: 'Page Collection',
            path: slug,
            type: 'COLLECTION',
            deleteImage: !uploadedImages.length,
            image: imageUrl,
            directoryId: nestedElement,
            pageInfo: languageInputs,
            position: position,
            menu: menuShow,
            email: emailShow
          });
        }
        toggleToast('Success!', 'success');
        router.push('/admin/cms');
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

  const PageDirectoryOptions: SelectInput[] = useMemo(() => {
    return (
      PageData?.reduce((acc, item) => {
        const translated = translate<pageToLanguage & { language: Language }>(item);
        return [...acc, { value: item.id, text: translated.name }];
      }, [] as SelectInput[]) ?? []
    );
  }, [PageData]);

  const removeImgCallback = (imagePath: string) => {
    setOpen(true);
    setImagePath(imagePath);
  };

  const handleClose = () => {
    setOpen(false);
  };

  const deleteImage = () => {
    setUploadedImages((prev) => {
      return prev.filter((it) => it !== imagePath);
    });
    setOpen(false);
  };
  const onImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.files as FileList;

    if (!value) return;

    const fileList = Array.from(value);
    setImagen(fileList);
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

  useMemo(() => {
    if (openFlash) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, [openFlash]);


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
        <ArticleWithTitle title={mode === 'create' ? t('titleCollection') : t('updatePageCollection')} />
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
              <PageCollectionInfo
                language={lang}
                manageValues={manageLanguageInputs}
                languageInfo={languageInputs.find((x) => x.languageId === lang.id)}
              />
            </TabPanel>
          ))}
        <TextField
          id="outlined-basic"
          value={slug}
          label={t('menu-item-slug')}
          variant="outlined"
          className="my-4 w-full"
          onChange={(ev) => setSlug(ev.target.value)}
        />
        <SelectWithTitle
          title={t('menu-item-NestedElement')}
          onChange={(val) => setNestedElement(val)}
          value={nestedElement}
          className="rounded-md border-2 px-4 focus:outline-none "
          id="language-select"
          options={PageDirectoryOptions}
          containerClassName="border-b"
        />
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
          type={'file'}
          onChange={onImageUpload}
          inputProps={{ multiple: false, accept: ['image/*'] }}
          subtitle={t('subtitleimagen')}
          images={uploadedImages}
          removeImgCallback={removeImgCallback}
        />
        <FormGroup>
          <FormControlLabel
            control={<Checkbox checked={menuShow} onChange={(e) => setMenuShow(e.target.checked)} />}
            label={t('checkboxMenu')}
          />
          <FormControlLabel
            control={<Checkbox checked={emailShow} onChange={(e) => setEmailShow(e.target.checked)} />}
            label={t('checkboxEmail')}
          />
        </FormGroup>
        <div className="flex w-full flex-row gap-2 pt-10">
          <Button
            onClick={handleClick}
            className="border-solid border-blue-500 bg-blue-500 text-white hover:border hover:bg-blue-900"
          >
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

export default withSnackbar(withLanguage(withUploadFile(PageCollectionForm)));
