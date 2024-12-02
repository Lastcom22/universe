/* eslint-disable react-hooks/exhaustive-deps */
/* eslint-disable @typescript-eslint/no-misused-promises */
/* eslint-disable @typescript-eslint/no-non-null-assertion */
import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { InputLabel, Button, FormGroup, FormControlLabel, Checkbox, CircularProgress, TextField } from '@mui/material';
import { useTranslations } from 'next-intl';
import { useRouter } from 'next/router';

import TabPanel from '@/components/ui-component/TabPanel';
import withLanguage, { type WithLanguageProps } from '@/hof/withLanguage';
import SelectWithTitle, { type SelectInput } from '@/components/ui-component/SelectWithTitle';
import { api } from '@/utils/api';
import withUploadFile, { type WithUploadFileProps } from '@/hof/withUploadFile';
import ArticleWithTitle from '@/components/ui-component/ArticleWithTitle';
import TextFieldWithTitle from '@/components/ui-component/TextFieldWithTitle';
import AutocompleteWithTitleFreesolo from '@/components/ui-component/AutocompleteWithTitleFreesolo';
import { type ItemsRepositoryFull } from '@/pages/admin/cms/update/[id]/itemsRepository';
import FlashMessage from '@/utils/flash-messages/messages';
import withSnackbar, { type WithSnackbarProps } from '@/hoc/withSnackbar';
import LanguageTabs from '@/components/ui-component/LanguageTabs';
import ArchiveItemInfo, { type LanguageInputInfo } from './ArchiveItemInfo';

const ArchiveItemForm = ({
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
  const [position, setPosition] = useState(item?.position ?? 0);
  const [autoCompleteValueTag, setAutoCompleteValueTag] = useState<string[]>(item?.tags.map((tag) => tag.name) ?? []);
  const [value, setValue] = useState(0);
  const [category, setCategory] = useState<string>(item?.categories[0]?.category.id ?? '');
  const [loading, setLoading] = useState(false);
  const [openFlash, setOpenFlash] = useState(false);
  const [showInScialNetwoks, setShowInScialNetwoks] = useState(item?.socialNetworks ?? false);

  const languageId = getLanguageId();

  const [toAddTags, setToAddTags] = useState<string[]>([]);
  const [deletedTags, setDeletedTags] = useState<string[]>([]);

  const { data: languageData } = api.language.getAll.useQuery();
  const { data: categoryData } = api.pages.getCategoryItem.useQuery({ idPage: item?.pageId ?? '' });
  const { data: tagData } = api.pages.getAllTags.useQuery();

  const [languageInputs, setLanguageInputs] = useState<LanguageInputInfo[]>(
    item?.translations.map((info) => ({
      languageId: info.langId,
      info: { name: info.title, description: info.body }
    })) ?? []
  );

  const [languageIds, setLanguageIds] = useState<string[]>([...(item?.translations.map((x) => x.langId) || [])]);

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

  const deleteTag = useCallback((val: string) => {
    setDeletedTags((prev) => [...prev, val]);
    setAutoCompleteValueTag((autoCompleteValue) => autoCompleteValue.filter((filterTag) => val !== filterTag));
  }, []);

  const addTag = useCallback((val: string | string[]) => {
    const newTags = !Array.isArray(val) ? [val] : val;
    setToAddTags(newTags);
    setAutoCompleteValueTag(newTags);
  }, []);

  const languageOptions = useMemo(() => {
    return (
      languageData?.reduce((acc, elem) => {
        return [...acc, ...(languageIds.includes(elem.id) ? [] : [{ value: elem.id, text: elem.name }])];
      }, [] as SelectInput[]) ?? []
    );
  }, [languageData, languageIds]);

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

  const createItem = api.pages.addItemRepository.useMutation();
  const updateItem = api.pages.updateItemRepository.useMutation();

  const [file, setFile] = useState<File[]>([]);

  const handleClick = async () => {
    if (
      languageInputs.length === 0 ||
      languageInputs.some((input) => !input?.info.name || !input?.info.description || input?.info.description === '<p><br></p>')
    ) {
      setOpenFlash(true);
      return;
    }
    setLoading(true);

    let withAttachments = true;
    const processedFile = {
      path: '',
      name: '',
      size: '',
      type: ''
    };

    if (file && file.length > 0) {
      processedFile.name = file[0]?.name ?? '';
      processedFile.size = `${file[0]?.size ?? ''}`;
      processedFile.type = file[0]?.type ?? '';

      const result = await uploadFn(file, () => {
        withAttachments = false;
        setLoading(false);
        toggleToast(t('upload_attachments_error'));
      });

      processedFile.path = Array.isArray(result) && result.length > 0 ? result[0] ?? '' : '';
    }

    if (withAttachments) {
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
            attachment: processedFile,
            position,
            ShowInScialNetwoks: showInScialNetwoks,
            type: 'ATTACHMENT',
            translations: languageInputs
          });
        } else if (mode === 'edit') {
          await updateItem.mutateAsync({
            id: item!.id,
            listToDeleteTags: operationsTags.toDelete,
            listToAddTags: operationsTags.toAdd,
            categoryId: category,
            attachment: processedFile,
            position,
            ShowInScialNetwoks: showInScialNetwoks,
            type: 'ATTACHMENT',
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

  const onFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.files as FileList;
    if (!value) return;

    const fileList = Array.from(value);
    setFile(fileList);
  };

  useMemo(() => {
    if (openFlash) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, [openFlash]);

  const optionsTags = useMemo(() => tagData?.map((option) => option.name) ?? [], [tagData]);

  useEffect(() => {
    setLanguageIds((prev) => [...prev, languageId]);
  }, [languageId]);

  return (
    <div className="w-full bg-white px-5 py-10 shadow shadow-gray-400">
      {openFlash && <FlashMessage onClose={() => setOpenFlash(false)} open message={t('flashMessage.title')} />}
      <ArticleWithTitle title={mode === 'create' ? t('AddItemsArchiveRepository') : t('editItemRepositoryArchive')} />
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
            <ArchiveItemInfo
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
        onChange={(event, value) => addTag(value ?? [])}
        multiple
        onDelete={deleteTag}
        options={optionsTags}
        renderInput={(params) => <TextField {...params} title="delete" />}
        subtitle={t('subtitleTag')}
      />
      <TextFieldWithTitle
        title={t('menu-item-archived')}
        required={false}
        id="input-file-image-room"
        type="file"
        onChange={onFileUpload}
        inputProps={{ multiple: false }}
        subtitle={t('subtitleimagen')}
      />
      <FormGroup>
        <FormControlLabel
          className="mt-4"
          control={<Checkbox checked={showInScialNetwoks} onChange={(e) => setShowInScialNetwoks(e.target.checked)} />}
          label={'¿Mostrar acciones para compartir en redes sociales?'}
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
  );
};

export default withSnackbar(withLanguage(withUploadFile(ArchiveItemForm)));
