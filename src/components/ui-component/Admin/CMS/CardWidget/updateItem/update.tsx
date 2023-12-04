/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable react-hooks/exhaustive-deps */
/* eslint-disable @typescript-eslint/no-non-null-assertion */
/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable @typescript-eslint/no-misused-promises */
/* eslint-disable prefer-const */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
import SelectWithTitle, { type SelectInput } from '@/components/ui-component/SelectWithTitle';
import { api } from '@/utils/api';
import { type AutocompleteRenderInputParams } from '@mui/material';
import {
  InputLabel,
  Tab,
  Tabs,
  IconButton,
  Menu,
  MenuItem,
  Button,
  FormGroup,
  CircularProgress,
  FormControlLabel,
  Checkbox
} from '@mui/material';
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
import React, { useState, useEffect, useMemo, useCallback, type BaseSyntheticEvent, type SyntheticEvent, useRef } from 'react';
import ArticleWithTitle from '@/components/ui-component/ArticleWithTitle';
import TextFieldWithTitle from '@/components/ui-component/TextFieldWithTitle';
import AutocompleteWithTitleFreesolo from '@/components/ui-component/AutocompleteWithTitleFreesolo';
import InputFieldWithTitle from '@/components/ui-component/InputFieldWithTitle';
import ModalConfirmationDelete from '@/components/ui-component/ModalConfirmationDelete';
import UpdateItemInfo from './updateInfo';
import { type dataWidgetCard } from '@/pages/admin/config/cardWidget/[id]/update';

type LanguageInputInfo = {
  languageId: string;
  info: {
    name: string | undefined;
    description: string | undefined;
    link: string | undefined;
    titleLink?: string | undefined;
  };
};

const UpdateItemCardWidget = ({ data, getLanguageId, uploadFn }: { data: dataWidgetCard } & WithLanguageProps & WithUploadFileProps) => {
  const t = useTranslations('AdminConfig.cardWidget');

  const router = useRouter();
  const dialogRef = useRef();

  const [position, setPosition] = useState(data?.position ?? 0);
  const [newWindows, setNewWindows] = useState<boolean>(data.openNewPage ?? false);
  const [open, setOpen] = useState(false);

  const [loading, setLoading] = useState(false);

  const [uploadedImages, setUploadedImages] = useState<string[]>([...(data?.image ? [data.image] : [])]);
  const [imagen, setImage] = useState<File[]>([]);

  const [value, setValue] = useState(0);
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const openMenu = Boolean(anchorEl);

  const languageId = getLanguageId();
  const [imagePath, setImagePath] = useState<string>('');

  const { data: languageData } = api.language.getAll.useQuery();

  const [languageInputs, setLanguageInputs] = useState<LanguageInputInfo[]>(
    data.translations.map((info) => {
      return {
        languageId: info.langId,
        info: { name: info.title ?? '', description: info.body ?? '', link: info.url ?? '', titleLink: info.titleUrl ?? '' }
      };
    }) ?? ([] as LanguageInputInfo[])
  );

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
    link,
    titleLink
  }: {
    langId: string;
    name?: string;
    description?: string;
    link?: string;
    titleLink?: string;
  }) {
    const langInputIndex = languageInputs.findIndex((lang) => lang.languageId === langId);

    if (langInputIndex === -1) {
      const input = [
        ...languageInputs,
        { languageId: langId, info: { name: name, description: description, link: link, titleLink: titleLink } }
      ];
      setLanguageInputs(input);
    } else {
      const newLangInput = {
        languageId: langId,
        info: {
          name: name !== undefined ? name : languageInputs[langInputIndex]?.info.name,
          description: description !== undefined ? description : languageInputs[langInputIndex]?.info.description,
          link: link !== undefined ? link : languageInputs[langInputIndex]?.info.link,
          titleLink: titleLink !== undefined ? titleLink : languageInputs[langInputIndex]?.info.titleLink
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
  const handleCloseMenu = () => {
    setAnchorEl(null);
  };

  const OnClickNewValue = (val: string) => {
    setLanguageIds((prev) => [...prev, val]);
    setAnchorEl(null);
  };

  const Update = api.cardWidget.Update.useMutation();

  const handleClick = async () => {
    setLoading(true);
    let withImageSuccess = true;
    let imageUrl = '';

    if (imagen && imagen.length > 0) {
      imageUrl =
        (
          await uploadFn(imagen, () => {
            withImageSuccess = false;
          })
        )[0] ?? '';
    }

    if (withImageSuccess) {
      Update.mutateAsync({
        id: data.id,
        position,
        image: imageUrl,
        openNewWindows: newWindows,
        translations: languageInputs
      })
        .then(() => router.back())
        .catch((err) => console.log(err))
        .finally(() => console.log('ready'));
    }
  };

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

  const ITEM_HEIGHT = 48;

  return (
    <>
      <ModalConfirmationDelete
        ref={dialogRef}
        open={open}
        closeModal={handleClose}
        onConfirm={deleteImage}
        messageDialog={t('messageDialog')}
        textButton={t('textButton')}
      />
      <div className="w-full bg-white px-5 pb-10 pt-10 shadow shadow-gray-400">
        <ArticleWithTitle title={t('updateTitle')} />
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
            open={openMenu}
            onClose={handleCloseMenu}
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
                <UpdateItemInfo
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

        <InputFieldWithTitle
          title={t('imagen')}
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
            className="mt-4"
            control={<Checkbox checked={newWindows} />}
            label={t('newWindows')}
            onChange={(e: any) => setNewWindows(e.target.checked as boolean)}
          />
        </FormGroup>

        <div className="flex w-full flex-row gap-2 pt-10">
          <Button
            disabled={!languageInputs[0]?.info.name}
            onClick={handleClick}
            className="border-solid border-blue-500 bg-blue-500 text-white hover:border hover:bg-blue-900"
          >
            {t('save')}
          </Button>
          <Button className="border border-solid border-blue-500" onClick={() => router.back()}>
            {t('cancel')}
          </Button>
        </div>
        {loading && (
          <div className="fixed left-0 top-0 z-50 flex h-full w-full items-center justify-center bg-black bg-opacity-50">
            <CircularProgress className="text-secondary" />
          </div>
        )}
      </div>
    </>
  );
};

export default withLanguage(withUploadFile(UpdateItemCardWidget));
