/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable @typescript-eslint/no-misused-promises */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable react-hooks/exhaustive-deps */
import SelectWithTitle, { type SelectInput } from '@/components/ui-component/SelectWithTitle';
import { api } from '@/utils/api';
import { InputLabel, Button, FormGroup, FormControlLabel, Checkbox, CircularProgress, TextField, type AutocompleteRenderInputParams } from '@mui/material';
import TabPanel from '@/components/ui-component/TabPanel';
import withLanguage, { type WithLanguageProps } from '@/hof/withLanguage';
import { useTranslations } from 'next-intl';
import withUploadFile, { type WithUploadFileProps } from '@/hof/withUploadFile';
import { useRouter } from 'next/router';
import React, { useState, useEffect, useMemo, useCallback, type BaseSyntheticEvent, type SyntheticEvent } from 'react';
import ArticleWithTitle from '@/components/ui-component/ArticleWithTitle';
import TextFieldWithTitle from '@/components/ui-component/TextFieldWithTitle';
import AddItemLinkInfoRepository from './InfoLink';
import AutocompleteWithTitleFreesolo from '@/components/ui-component/AutocompleteWithTitleFreesolo';
import FlashMessage from '@/utils/flash-messages/messages';
import withSnackbar, { type WithSnackbarProps } from '@/hoc/withSnackbar';
import LanguageTabs from '@/components/ui-component/LanguageTabs';

type LanguageInputInfo = {
  languageId: string;
  info: {
    name: string | undefined;
    description: string | undefined;
    link: string | undefined;
  };
};

const AddItemLinkRepository = ({
  idPage,
  getLanguageId,
  toggleToast,
  uploadFn
}: { idPage: string } & WithLanguageProps & WithSnackbarProps & WithUploadFileProps) => {
  const t = useTranslations('AdminCms.page_directoryAndCollection');
  const [openFlash, setOpenFlash] = useState(false);

  const router = useRouter();
  const [position, setPosition] = useState(0);

  const [value, setValue] = useState(0);
  const [loading, setLoading] = useState(false);

  const [autoCompleteValueTag, setAutoCompleteValueTag] = useState<string[]>([]);

  const [newWindows, setNewWindows] = useState(false);

  const [category, setCategory] = useState<string>('');

  const { data: tagData } = api.pages.getAllTags.useQuery();

  const languageId = getLanguageId();

  const { data: languageData } = api.language.getAll.useQuery();

  const { data: categoryData } = api.pages.getCategoryItem.useQuery({ idPage });

  const [languageInputs, setLanguageInputs] = useState<LanguageInputInfo[]>([]);

  const [languageIds, setLanguageIds] = useState<string[]>([languageId]);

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

  const optionsTags = useMemo(() => {
    return tagData?.map((option) => option.name) ?? [];
  }, [tagData]);

  const deleteTag = useCallback((val: string) => {
    setAutoCompleteValueTag((autoCompleteValue) => autoCompleteValue.filter((filterTag) => val !== filterTag));
  }, []);

  useEffect(() => {
    setLanguageIds((prev) => [...prev, languageId]);
  }, [languageId]);

  useMemo(() => {
    if (openFlash) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, [openFlash]);

  function manageLanguageInputs({
    langId,
    name,
    description,
    link
  }: {
    langId: string;
    name?: string;
    description?: string;
    link?: string;
  }) {
    const langInputIndex = languageInputs.findIndex((lang) => lang.languageId === langId);

    if (langInputIndex === -1) {
      const input = [...languageInputs, { languageId: langId, info: { name: name, description: description, link: link } }];
      setLanguageInputs(input);
    } else {
      const newLangInput = {
        languageId: langId,
        info: {
          name: name !== undefined ? name : languageInputs[langInputIndex]?.info.name,
          description: description !== undefined ? description : languageInputs[langInputIndex]?.info.description,
          link: link !== undefined ? link : languageInputs[langInputIndex]?.info.link
        }
      };

      const input = [...languageInputs];
      input[langInputIndex] = newLangInput;
      setLanguageInputs(input);
    }
  }

  const removeLanguage = (id: string) => {
    setValue(value - 1);
    setLanguageIds((prev) => prev.filter((x) => x !== id));
    setLanguageInputs((prev) => prev.filter((x) => x.languageId !== id));
  };

  const create = api.pages.addItemRepository.useMutation();
  const [img, setImg] = useState<File[]>([]);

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

    if (img && img.length > 0) {
      const result = await uploadFn(img, () => {
        withImageSuccess = false;
        setLoading(false);
        toggleToast(t('upload_image_error'));
      });

      imageUrl = Array.isArray(result) && result.length > 0 ? result[0] ?? '' : '';
    }

    if (withImageSuccess) {
      create
        .mutateAsync({
          pageId: idPage,
          tags: autoCompleteValueTag,
          categoryId: category,
          position,
          image: imageUrl,
          openNewPage: newWindows,
          type: 'LINK',
          translations: languageInputs
        })
        .then(() => router.back())
        .catch((err) => console.log(err))
        .finally(() => console.log('ready'));
    }
  };

  const onImageUpload = (e: BaseSyntheticEvent) => {
    const value = e.target.files as FileList;

    if (!value) return;

    const fileList = Array.from(value);
    setImg(fileList);
  };

  return (
    <>
      <div className="w-full bg-white px-5 py-10 shadow shadow-gray-400">
        {openFlash && <FlashMessage onClose={() => setOpenFlash(false)} open message={t('flashMessage.title')} />}
        <ArticleWithTitle title={t('TitleLink')} />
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
                <AddItemLinkInfoRepository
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

        <TextFieldWithTitle
          title={'Imagen'}
          required={false}
          id="input-file-image-room"
          type={'file'}
          inputProps={{ multiple: false, accept: ['image/*'] }}
          onChange={onImageUpload}
          subtitle={t('subtitleimagen')}
        />

        <SelectWithTitle
          title={t('categoryTitle')}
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
            setAutoCompleteValueTag(value as string[]);
          }}
          multiple={true}
          onDelete={deleteTag}
          options={optionsTags}
          renderInput={(params: AutocompleteRenderInputParams) => <TextField {...params} title={'delete'} />}
          subtitle={t('subtitleTag')}
        />

        <FormGroup>
          <FormControlLabel
            className="mt-4"
            control={<Checkbox />}
            label={'abrir en otra nueva ventana?'}
            onChange={(e: any) => setNewWindows(e.target.checked as boolean)}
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

export default withSnackbar(withLanguage(withUploadFile(AddItemLinkRepository)));
