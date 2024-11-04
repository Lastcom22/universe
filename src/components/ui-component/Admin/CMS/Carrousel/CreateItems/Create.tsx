/* eslint-disable @typescript-eslint/no-misused-promises */
import { type SelectInput } from '@/components/ui-component/SelectWithTitle';
import { api } from '@/utils/api';
import { InputLabel, Tab, Tabs, IconButton, Menu, MenuItem, Button, CircularProgress, FormControlLabel, Checkbox } from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import FormControl from '@mui/material/FormControl';
import Select, { type SelectChangeEvent } from '@mui/material/Select';
import TabPanel, { a11yProps } from '@/components/ui-component/TabPanel';
import ClearIcon from '@mui/icons-material/Clear';
import { TextField } from '@mui/material';
import withLanguage, { type WithLanguageProps } from '@/hof/withLanguage';
import { useTranslations } from 'next-intl';
import withUploadFile, { type WithUploadFileProps } from '@/hof/withUploadFile';
import { useRouter } from 'next/router';
import React, { useState, useEffect, useMemo } from 'react';
import ArticleWithTitle from '@/components/ui-component/ArticleWithTitle';
import TextFieldWithTitle from '@/components/ui-component/TextFieldWithTitle';
import AddItemInfo from './info';
import type { PageToWidget } from '@prisma/client';
import { type contentCarrousel } from '../View';
import FlashMessage from '@/utils/flash-messages/messages';
import withSnackbar, { type WithSnackbarProps } from '@/hoc/withSnackbar';

type LanguageInputInfo = {
  languageId: string;
  info: {
    name: string | undefined;
    description: string | undefined;
    link: string | undefined;
  };
};

const AddItem = ({
  type,
  widget,
  content,
  getLanguageId,
  toggleToast,
  uploadFn
}: { type: 'VIDEO' | 'SLIDE'; widget: PageToWidget; content: { ids: contentCarrousel[] } } & WithLanguageProps & WithSnackbarProps & WithUploadFileProps) => {
  const t = useTranslations('AdminConfig.CreateCarrousel');
  const languageId = getLanguageId();
  const router = useRouter();

  const [openFlash, setOpenFlash] = useState(false);

  const [ids, setIds] = useState<contentCarrousel[]>(content.ids || []);
  const [position, setPosition] = useState(0);
  const [loading, setLoading] = useState(false);
  const [img, setImg] = useState<File[]>([]);
  const [visible, setVisible] = useState(true);

  const [value, setValue] = useState(0);
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const open = Boolean(anchorEl);

  const { data: languageData } = api.language.getAll.useQuery();

  const [alingText, setAlingText] = useState<'DEFAULT' | 'TEXT_LEFT' | 'TEXT_RIGHT'>('DEFAULT');

  const [languageInputs, setLanguageInputs] = useState<LanguageInputInfo[]>([]);

  const [languageIds, setLanguageIds] = useState<string[]>([languageId]);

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

  useMemo(() => {
    if (openFlash) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, [openFlash]);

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

  const create = api.carrousel.create.useMutation();
  const update = api.pages.updateWidget.useMutation();

  const doUpdate = (newId: string) => {
    update
      .mutateAsync({
        id: widget.id,
        content: { ids: [...ids, { id: newId }] }
      })
      .then(() => {
        router.reload();
      })
      .catch((err) => {
        console.error(err);
      });
  };

  const handleClick = async () => {
    if (
      languageInputs.length === 0 ||
      languageInputs.some((input) => !input?.info.name || (!input?.info.description && !input?.info.link))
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
          position,
          visible,
          textAlign: alingText,
          image: imageUrl,
          type: type,
          translations: languageInputs
        })
        .then((createdObject) => {
          const newId = createdObject.id;
          setIds((prev) => [...prev, { id: newId }]);
          doUpdate(newId);
        })
        .catch((err) => console.log(err))
        .finally(() => console.log('ready'));
    }
  };

  const onImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.files as FileList;

    if (!value) return;

    const fileList = Array.from(value);
    setImg(fileList);
  };

  const ITEM_HEIGHT = 48;
  return (
    <>
      <div className="w-full bg-white px-5 pb-10 pt-10 shadow shadow-gray-400">
        {openFlash && <FlashMessage onClose={() => setOpenFlash(false)} open message={t('flashMessage.title')} />}
        <ArticleWithTitle title={type === 'VIDEO' ? t('createVideo') : t('createSlide')} />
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
                <AddItemInfo
                  type={type}
                  language={lang}
                  manageValues={manageLanguageInputs}
                  languageInfo={languageInputs.find((x) => x.languageId === lang.id)}
                />
              </TabPanel>
            );
          })}
        <TextField
          value={position}
          label={t('position')}
          variant="outlined"
          type="number"
          className="my-4 w-full"
          onChange={(ev) => setPosition(parseInt(ev.target.value))}
        />
        {type === 'SLIDE' && (
          <TextFieldWithTitle
            title={t('imagen')}
            required={false}
            id="input-file-image-room"
            type={'file'}
            inputProps={{ multiple: false, accept: ['image/*'] }}
            onChange={onImageUpload}
            subtitle={t('subtitleimagen')}
          />
        )}

        <FormControl fullWidth>
          <InputLabel id="demo-simple-select-label">Text</InputLabel>
          <Select
            labelId="demo-simple-select-label"
            id="demo-simple-select"
            value={alingText}
            label="text"
            onChange={(e: SelectChangeEvent) => setAlingText(e.target.value as 'TEXT_LEFT' | 'TEXT_RIGHT' | 'DEFAULT')}
          >
            <MenuItem value={'DEFAULT'}>Default</MenuItem>
            <MenuItem value={'TEXT_RIGHT'}>TEXT_RIGHT</MenuItem>
            <MenuItem value={'TEXT_LEFT'}>TEXT_LEFT</MenuItem>
          </Select>
        </FormControl>
        <FormControlLabel
          className="mt-4"
          control={<Checkbox checked={visible} />}
          label={'Visible'}
          onChange={(e: React.ChangeEvent<unknown>, checked: boolean) => setVisible(checked)}
        />
        <div className="flex w-full flex-row gap-2 pt-10">
          <Button onClick={handleClick} className="border-solid border-blue-500 bg-blue-500 text-white hover:border hover:bg-blue-900">
            {type === 'VIDEO' ? t('addVideo') : t('addSlide')}
          </Button>
          <Button className="border border-solid border-blue-500" onClick={() => router.reload()}>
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

export default withSnackbar(withLanguage(withUploadFile(AddItem)));
