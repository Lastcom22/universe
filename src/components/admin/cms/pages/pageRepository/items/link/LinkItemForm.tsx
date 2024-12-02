/* eslint-disable @typescript-eslint/no-misused-promises */
/* eslint-disable react-hooks/exhaustive-deps */
/* eslint-disable @typescript-eslint/no-non-null-assertion */
import SelectWithTitle, { type SelectInput } from '@/components/ui-component/SelectWithTitle';
import { api } from '@/utils/api';
import {
  InputLabel,
  Button,
  FormGroup,
  FormControlLabel,
  Checkbox,
  TextField,
  CircularProgress,
  type AutocompleteRenderInputParams
} from '@mui/material';
import TabPanel from '@/components/ui-component/TabPanel';
import withLanguage, { type WithLanguageProps } from '@/hof/withLanguage';
import { useTranslations } from 'next-intl';
import withUploadFile, { type WithUploadFileProps } from '@/hof/withUploadFile';
import { useRouter } from 'next/router';
import React, { useState, useEffect, useMemo, useCallback, type SyntheticEvent, useRef } from 'react';
import ArticleWithTitle from '@/components/ui-component/ArticleWithTitle';
import AutocompleteWithTitleFreesolo from '@/components/ui-component/AutocompleteWithTitleFreesolo';
import InputFieldWithTitle from '@/components/ui-component/InputFieldWithTitle';
import ModalConfirmationDelete from '@/components/ui-component/ModalConfirmationDelete';
import FlashMessage from '@/utils/flash-messages/messages';
import withSnackbar, { type WithSnackbarProps } from '@/hoc/withSnackbar';
import LanguageTabs from '@/components/ui-component/LanguageTabs';
import { type ItemsRepositoryFull } from '@/pages/admin/cms/update/[id]/itemsRepository';
import LinkItemInfo, { type LanguageInputInfo } from './LinkItemInfo';


const LinkItemForm = ({
  idPage,
  mode,
  item,
  getLanguageId,
  toggleToast,
  uploadFn
}: {
  idPage?: string;
  mode: 'create' | 'edit';
  item?: ItemsRepositoryFull;
} & WithLanguageProps &
  WithSnackbarProps &
  WithUploadFileProps) => {
  const t = useTranslations('AdminCms.page_directoryAndCollection');
  const router = useRouter();
  const dialogRef = useRef();

  const [position, setPosition] = useState(item?.position ?? 0);
  const [toAddTags, setToAddTags] = useState<string[]>([]);
  const [deletedTags, setDeletedTags] = useState<string[]>([]);
  const [uploadedImages, setUploadedImages] = useState<string[]>([...(item?.image ? [item.image] : [])]);
  const [value, setValue] = useState(0);
  const [openFlash, setOpenFlash] = useState(false);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [imagePath, setImagePath] = useState<string>('');
  const [imagen, setImagen] = useState<File[]>([]);
  const [autoCompleteValueTag, setAutoCompleteValueTag] = useState<string[]>(item?.tags.map((tag) => tag.name) ?? []);
  const [newWindows, setNewWindows] = useState(item?.openNewPage ?? false);
  const [category, setCategory] = useState<string>(item?.categories[0]?.category.id ?? '');

  const languageId = getLanguageId();
  const { data: tagData } = api.pages.getAllTags.useQuery();
  const { data: languageData } = api.language.getAll.useQuery();
  const { data: categoryData } = api.pages.getCategoryItem.useQuery({ idPage: item?.pageId ?? '' });

  const [languageInputs, setLanguageInputs] = useState<LanguageInputInfo[]>(
    item?.translations.map((info) => ({
      languageId: info.langId,
      info: { name: info.title, description: info.body, link: info.url ?? '' }
    })) ?? []
  );

  const [languageIds, setLanguageIds] = useState<string[]>([...(item?.translations.map((x) => x.langId) || [])]);

  const languageOptions = useMemo(() => {
    return (
      languageData?.reduce((acc, elem) => {
        return [...acc, ...(languageIds.includes(elem.id) ? [] : [{ value: elem.id, text: elem.name }])];
      }, [] as SelectInput[]) ?? []
    );
  }, [languageData, languageIds]);

  const categories: SelectInput[] = useMemo(() => {
    return (
      categoryData?.reduce((acc: SelectInput[], item) => {
        return [
          ...acc,
          { value: item.id, text: item.translations.find((x) => x.langId === languageId)?.title ?? item.translations[0]?.title ?? '' }
        ];
      }, [] as SelectInput[]) ?? []
    );
  }, [categoryData]);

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
          name: name ?? languageInputs[langInputIndex]?.info.name,
          description: description ?? languageInputs[langInputIndex]?.info.description,
          link: link ?? languageInputs[langInputIndex]?.info.link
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

  const createItem = api.pages.addItemRepository.useMutation();
  const updateItem = api.pages.updateItemRepository.useMutation();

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
    let withImageSuccess = true;
    let imageUrl = '';

    if (imagen && imagen.length > 0) {
      const result = await uploadFn(imagen, () => {
        withImageSuccess = false;
        setLoading(false);
        toggleToast(t('upload_image_error'));
      });

      imageUrl = Array.isArray(result) && result.length > 0 ? result[0] ?? '' : '';
    }

    if (withImageSuccess) {
      const operationsTags = {
        toDelete: deletedTags,
        toAdd: toAddTags.filter((tag) => !deletedTags.includes(tag))
      };

      try {
        if (mode === 'create') {
          await createItem.mutateAsync({
            pageId: idPage!,
            tags: autoCompleteValueTag,
            categoryId: category,
            position,
            image: imageUrl,
            openNewPage: newWindows,
            type: 'LINK',
            translations: languageInputs
          });
        } else if (mode === 'edit') {
          await updateItem.mutateAsync({
            id: item!.id,
            listToDeleteTags: operationsTags.toDelete,
            listToAddTags: operationsTags.toAdd,
            categoryId: category,
            deleteImage: !uploadedImages.length,
            position,
            image: imageUrl,
            openNewPage: newWindows,
            type: 'LINK',
            translations: languageInputs
          });
        }
        toggleToast('Success!', 'success');
        router.back();
      } catch (err: unknown) {
        toggleToast(err instanceof Error ? err.message : 'An unknown error occurred');
      } finally {
        setLoading(false);
      }
    }
  };

  const removeImgCallback = (imagePath: string) => {
    setOpen(true);
    setImagePath(imagePath);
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
        reader.onload = () => res(reader.result);
      });
    });

    Promise.all(urlPromises)
      .then((value) => setUploadedImages((prev) => [...prev, ...(value as string[])]))
      .catch((err) => console.log(err));
  };

  const optionsTags = useMemo(() => tagData?.map((option) => option.name) ?? [], [tagData]);

  const deleteTag = useCallback((val: string) => {
    setDeletedTags((prev) => [...prev, val]);
    setAutoCompleteValueTag((autoCompleteValue) => autoCompleteValue.filter((filterTag) => val !== filterTag));
  }, []);

  const addTag = useCallback((val: string | string[]) => {
    const newTags = !Array.isArray(val) ? [val] : val;
    setToAddTags(newTags);
    setAutoCompleteValueTag(newTags);
  }, []);

  useMemo(() => {
    if (openFlash) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, [openFlash]);

  useEffect(() => {
    setLanguageIds((prev) => [...prev, languageId]);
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
        <ArticleWithTitle title={mode === 'create' ? t('TitleLink') : t('TitleLinkUpdate')} />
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
          .map((lang, i) => {
            return (
              <TabPanel value={value} index={i} key={lang.abbreviation} className="mb-5">
                <InputLabel>{lang.name}</InputLabel>
                <LinkItemInfo
                  language={lang}
                  manageValues={manageLanguageInputs}
                  languageInfo={languageInputs.find((x) => x.languageId === lang.id)}
                />
              </TabPanel>
            );
          })}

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

        <SelectWithTitle
          title={t('categoryTitle')}
          value={category}
          onChange={(val) => setCategory(val)}
          className="rounded-md border-2 px-4 focus:outline-none"
          id="Category-select"
          options={categories}
        />

        <AutocompleteWithTitleFreesolo
          title={t('tagsTitle')}
          required={false}
          id="tags-of-ideas"
          value={autoCompleteValueTag}
          onChange={(event: SyntheticEvent, value: string | string[] | null) => {
            addTag(value ?? []);
          }}
          multiple={true}
          onDelete={deleteTag}
          options={optionsTags}
          renderInput={(params: AutocompleteRenderInputParams) => <TextField {...params} title={'delete'} />}
          subtitle={t('subtitleTag')}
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
