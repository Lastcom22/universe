/* eslint-disable react-hooks/exhaustive-deps */
/* eslint-disable @typescript-eslint/no-non-null-assertion */
/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable @typescript-eslint/no-misused-promises */
/* eslint-disable prefer-const */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
import SelectWithTitle, { type SelectInput } from '@/components/ui-component/SelectWithTitle';
import { api } from '@/utils/api';
import {
  InputLabel,
  Tab,
  Tabs,
  IconButton,
  Menu,
  MenuItem,
  Button,
  FormGroup,
  FormControlLabel,
  Checkbox,
  CircularProgress
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import TabPanel, { a11yProps } from '@/components/ui-component/TabPanel';
import ClearIcon from '@mui/icons-material/Clear';
import { TextField } from '@mui/material';
import { type AutocompleteRenderInputParams } from '@mui/material';
import withLanguage, { type WithLanguageProps } from '@/hof/withLanguage';
import { useTranslations } from 'next-intl';
import withUploadFile, { type WithUploadFileProps } from '@/hof/withUploadFile';
import { useRouter } from 'next/router';
import React, { useState, useEffect, useMemo, useCallback, type BaseSyntheticEvent, type SyntheticEvent } from 'react';
import ArticleWithTitle from '@/components/ui-component/ArticleWithTitle';
import TextFieldWithTitle from '@/components/ui-component/TextFieldWithTitle';
import AutocompleteWithTitleFreesolo from '@/components/ui-component/AutocompleteWithTitleFreesolo';
import type {
  Language,
  PageCollectionItemAttachment,
  PageItemToTranslation,
  PageRepositoryCategory,
  PageRepositoryItem,
  PageRepositoryItemCategory,
  tagsItems
} from '@prisma/client';
import AddItemArchiveRepoitoryInfo from './infoArchiveItem';
import FlashMessage from '@/utils/flash-messages/messages';
import withSnackbar, { type WithSnackbarProps } from '@/hoc/withSnackbar';

type LanguageInputInfo = {
  languageId: string;
  info: {
    name: string | undefined;
    description: string | undefined;
  };
};

const UpdateItemArchiveRepository = ({
  item,
  getLanguageId,
  toggleToast,
  uploadFn
}: {
  item: PageRepositoryItem & {
    translations: (PageItemToTranslation & { language: Language })[];
    attachments: PageCollectionItemAttachment;
    tags: tagsItems[];
    categories: PageRepositoryItemCategory & { category: PageRepositoryCategory }[];
  };
} & WithLanguageProps &
  WithSnackbarProps &
  WithUploadFileProps) => {
  const t = useTranslations('AdminCms.page_directoryAndCollection');

  const router = useRouter();
  const [position, setPosition] = useState(item.position);

  const [autoCompleteValueTag, setAutoCompleteValueTag] = useState<string[]>(item.tags.map((tag) => tag.name));

  const [value, setValue] = useState(0);
  const [category, setCategory] = useState<string>(item.categories[0]?.category.id ?? '');
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const open = Boolean(anchorEl);
  const [loading, setLoading] = useState(false);
  const [openFlash, setOpenFlash] = useState(false);

  const [showInScialNetwoks, setShowInScialNetwoks] = useState(item.socialNetworks);

  const languageId = getLanguageId();

  const [toAddTags, setToAddTags] = useState<string[]>([]);
  const [deletedTags, setDeletedTags] = useState<string[]>([]);

  const { data: languageData } = api.language.getAll.useQuery();

  const { data: categoryData } = api.pages.getCategoryItem.useQuery({ idPage: item.pageId });

  const { data: tagData } = api.pages.getAllTags.useQuery();

  const [languageInputs, setLanguageInputs] = useState<LanguageInputInfo[]>(
    item.translations.map((info) => {
      return {
        languageId: info.langId,
        info: { name: info.title, description: info.body }
      };
    }) ?? ([] as LanguageInputInfo[])
  );

  const [languageIds, setLanguageIds] = useState<string[]>([...item.translations.map((x) => x.langId)]);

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

  useMemo(() => {
    if (openFlash) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, [openFlash]);

  const optionsTags = useMemo(() => {
    return tagData?.map((option) => option.name) ?? [];
  }, [tagData]);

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

  useEffect(() => {
    setLanguageIds((prev) => [...prev, languageId]);
  }, [languageId]);

  function manageLanguageInputs({ langId, name, description }: { langId: string; name?: string; description?: string }) {
    const langInputIndex = languageInputs.findIndex((lang) => lang.languageId === langId);

    if (langInputIndex === -1) {
      const input = [...languageInputs, { languageId: langId, info: { name: name, description: description } }];
      setLanguageInputs(input);
    } else {
      const newLangInput = {
        languageId: langId,
        info: {
          name: name !== undefined ? name : languageInputs[langInputIndex]?.info.name,
          description: description !== undefined ? description : languageInputs[langInputIndex]?.info.description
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

  const handleClickMenu = (event: React.MouseEvent<HTMLElement>) => {
    setAnchorEl(event.currentTarget);
  };
  const handleClose = () => {
    setAnchorEl(null);
  };

  const OnClickNewValue = (val: string) => {
    setLanguageIds((prev) => [...prev, val]);
    setAnchorEl(null);
  };

  const Update = api.pages.updateItemRepository.useMutation();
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
      Update.mutateAsync({
        id: item.id,
        listToDeleteTags: operationsTags.toDelete,
        listToAddTags: operationsTags.toAdd,
        categoryId: category,
        attachment: processedFile,
        position,
        ShowInScialNetwoks: showInScialNetwoks,
        type: 'ATTACHMENT',
        translations: languageInputs
      })
        .then(() => router.back())
        .catch((err) => console.log(err))
        .finally(() => console.log('ready'));
    }
  };

  const onFileUpload = (e: BaseSyntheticEvent) => {
    const value = e.target.files as FileList;

    if (!value) return;

    const fileList = Array.from(value);
    setFile(fileList);
  };

  const ITEM_HEIGHT = 48;

  return (
    <>
      <div className="w-full bg-white px-5 pb-10 pt-10 shadow shadow-gray-400">
        {openFlash && <FlashMessage onClose={() => setOpenFlash(false)} open message={t('flashMessage.title')} />}
        <ArticleWithTitle title={t('editItemRepositoryArchive')} />
        <Tabs value={value} onChange={(e, newVal) => setValue(newVal as number)}>
          {languageData
            ?.filter((x) => languageIds.includes(x.id))
            .map((lang, i) => {
              return (
                <Tab
                  label={
                    <div>
                      <span>{lang.name}</span>
                      {lang.id !== languageId ? (
                        <IconButton onClick={() => removeLanguage(lang.id)} disabled={i !== value}>
                          <ClearIcon sx={{ fontSize: 15 }} />
                        </IconButton>
                      ) : null}
                    </div>
                  }
                  key={`${lang.abbreviation}-tab`}
                  {...a11yProps(i)}
                />
              );
            })}
          {languageOptions.length > 0 && (
            <IconButton onClick={handleClickMenu}>
              <AddIcon />
            </IconButton>
          )}
          <Menu
            anchorEl={anchorEl}
            open={open}
            onClose={handleClose}
            PaperProps={{
              style: {
                maxHeight: ITEM_HEIGHT * 4.5,
                width: '20ch'
              }
            }}
          >
            {languageOptions.map((lang) => (
              <MenuItem key={lang.value} onClick={() => OnClickNewValue(lang.value)}>
                {lang.text}
              </MenuItem>
            ))}
          </Menu>
        </Tabs>
        {languageData
          ?.filter((x) => languageIds.includes(x.id))
          .map((lang, i) => {
            return (
              <TabPanel value={value} index={i} key={lang.abbreviation} className="mb-5">
                <InputLabel>{lang.name}</InputLabel>
                <AddItemArchiveRepoitoryInfo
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

        <TextFieldWithTitle
          title={t('menu-item-archived')}
          required={false}
          id="input-file-image-room"
          type={'file'}
          onChange={onFileUpload}
          inputProps={{ multiple: false }}
          subtitle={t('subtitleimagen')}
        />

        <FormGroup>
          <FormControlLabel
            className="mt-4"
            control={<Checkbox checked={showInScialNetwoks} />}
            label={'¿Mostrar acciones para compartir en redes sociales?'}
            onChange={(e: any) => setShowInScialNetwoks(e.target.checked as boolean)}
          />
        </FormGroup>
        <div className="flex w-full flex-row gap-2 pt-10">
          <Button
            disabled={!languageInputs[0]?.info.name || !languageInputs[0]?.info.description}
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

export default withSnackbar(withLanguage(withUploadFile(UpdateItemArchiveRepository)));
