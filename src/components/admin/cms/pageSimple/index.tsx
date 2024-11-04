/* eslint-disable react-hooks/exhaustive-deps */
/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable @typescript-eslint/no-misused-promises */
/* eslint-disable prefer-const */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
import { type SelectInput } from '@/components/ui-component/SelectWithTitle';
import { api } from '@/utils/api';
import { InputLabel, Tab, Tabs, IconButton, Menu, MenuItem, Button, CircularProgress } from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import TabPanel, { a11yProps } from '@/components/ui-component/TabPanel';
import ClearIcon from '@mui/icons-material/Clear';
import { TextField } from '@mui/material';
import withLanguage, { type WithLanguageProps } from '@/hof/withLanguage';
import { useTranslations } from 'next-intl';
import FormGroup from '@mui/material/FormGroup';
import FormControlLabel from '@mui/material/FormControlLabel';
import Checkbox from '@mui/material/Checkbox';
import withUploadFile, { type WithUploadFileProps } from '@/hof/withUploadFile';
import { useRouter } from 'next/router';
import React, { useState, useEffect, useMemo, type BaseSyntheticEvent } from 'react';
import ArticleWithTitle from '@/components/ui-component/ArticleWithTitle';
import PageSimpleInfo from './infoPageSimple';
import TextFieldWithTitle from '@/components/ui-component/TextFieldWithTitle';
import FlashMessage from '@/utils/flash-messages/messages';
import withSnackbar, { type WithSnackbarProps } from '@/hoc/withSnackbar';

type LanguageInputInfo = {
  languageId: string;
  info: {
    name: string | undefined;
    description: string | undefined;
  };
};

const CreatePageSimple = ({ getLanguageId, toggleToast, uploadFn }: WithLanguageProps & WithSnackbarProps & WithUploadFileProps) => {
  const t = useTranslations('AdminCms');
  const [openFlash, setOpenFlash] = useState(false);

  const router = useRouter();
  const [slug, setSlug] = useState('');
  const [imagen, setImage] = useState<File[]>([]);

  const [value, setValue] = useState(0);
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const open = Boolean(anchorEl);
  const [loading, setLoading] = useState(false);

  const [menuShow, setMenuShow] = useState<boolean>(false);
  const [emailShow, setEmailShow] = useState<boolean>(false);

  const languageId = getLanguageId();

  const { data: languageData } = api.language.getAll.useQuery();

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

  useMemo(() => {
    if (openFlash) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, [openFlash]);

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

  const save = api.pages.create.useMutation();
  const handleClick = async () => {
    if (languageInputs.length === 0 || languageInputs.some((input) => !input?.info.name || !input?.info.description) || !slug) {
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
        toggleToast(t('page_directoryAndCollection.upload_image_error'));
      });
    
      imageUrl = Array.isArray(result) && result.length > 0 ? result[0] ?? '' : '';
    }
    if (withImageSuccess) {
      save
        .mutateAsync({
          title: 'Page simple',
          path: slug,
          type: 'SIMPLE',
          image: imageUrl,
          pageInfo: languageInputs,
          menu: menuShow,
          email: emailShow
        })
        .then(() => {
          router.back();
        })
        .catch((err) => {
          console.log(err);
        });
    }
  };
  const onImageUpload = (e: BaseSyntheticEvent) => {
    const value = e.target.files as FileList;

    if (!value) return;

    const fileList = Array.from(value);
    setImage(fileList);
  };

  const ITEM_HEIGHT = 48;

  return (
    <>
      <div className="w-full bg-white px-5 pb-10 pt-10 shadow shadow-gray-400">
        {openFlash && <FlashMessage onClose={() => setOpenFlash(false)} open message={t('page_directoryAndCollection.flashMessage.title')} />}
        <ArticleWithTitle title={t('add_page_simple')} />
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
                <PageSimpleInfo
                  language={lang}
                  manageValues={manageLanguageInputs}
                  languageInfo={languageInputs.find((x) => x.languageId === lang.id)}
                />
              </TabPanel>
            );
          })}

        <TextField
          id="outlined-basic"
          value={slug}
          label={t('menu-item-slug')}
          variant="outlined"
          className="my-4 w-full"
          onChange={(ev) => setSlug(ev.target.value)}
        />
        <TextFieldWithTitle
          title={t('page_directoryAndCollection.menu-item-image')}
          required={false}
          id="input-file-image-room"
          type={'file'}
          onChange={onImageUpload}
          inputProps={{ multiple: false, accept: ['image/*'] }}
          subtitle={t('page_directoryAndCollection.subtitleimagen')}
        />
        <FormGroup>
          <FormControlLabel
            control={<Checkbox />}
            label={t('page_directoryAndCollection.checkboxMenu')}
            onChange={(e: any) => setMenuShow(e.target.checked as boolean)}
          />
          <b className="text-[11px]">{t('page_directoryAndCollection.checkboxMenuDesc')}</b>
          <FormControlLabel
            className="mt-4"
            control={<Checkbox />}
            label={t('page_directoryAndCollection.checkboxEmail')}
            onChange={(e: any) => setEmailShow(e.target.checked as boolean)}
          />
        </FormGroup>

        <div className="flex w-full flex-row gap-2 pt-10">
          <Button onClick={handleClick} className="border-solid border-blue-500 bg-blue-500 text-white hover:border hover:bg-blue-900">
            {t('page_directoryAndCollection.addPage')}
          </Button>

          <Button className="border border-solid border-blue-500" onClick={() => router.back()}>
            {t('page_directoryAndCollection.cancel')}
          </Button>
          {loading && (
            <div className="fixed left-0 top-0 z-50 flex h-full w-full items-center justify-center bg-black bg-opacity-25">
              <CircularProgress className="text-secondary" />
            </div>
          )}
        </div>
      </div>
    </>
  );
};

export default withSnackbar(withLanguage(withUploadFile(CreatePageSimple)));
