/* eslint-disable react-hooks/exhaustive-deps */
/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable @typescript-eslint/no-misused-promises */
/* eslint-disable prefer-const */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
import SelectWithTitle, { type SelectInput } from '@/components/ui-component/SelectWithTitle';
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
import React, { useState, useEffect, useRef, useMemo, type BaseSyntheticEvent } from 'react';
import ArticleWithTitle from '@/components/ui-component/ArticleWithTitle';
import type { Directory, Language, Page, pageToLanguage } from '@prisma/client';
import InputFieldWithTitle from '@/components/ui-component/InputFieldWithTitle';
import ModalConfirmationDelete from '@/components/ui-component/ModalConfirmationDelete';
import useLocalizeOrDefault from '@/hooks/useLocalizeOrDefault';
import type { ItemCollection } from '@/components/ui-component/Admin/CMS/PageCollection';
import type { FullRepositoryCategory } from '@/components/ui-component/Admin/CMS/PageSimpleHtml';
import PageCollectionInfo from './InfoPageCollection';
import FlashMessage from '@/utils/flash-messages/messages';
import withSnackbar, { type WithSnackbarProps } from '@/hoc/withSnackbar';

type LanguageInputInfo = {
  languageId: string;
  info: {
    name: string | undefined;
    description: string | undefined;
  };
};

type props = Page &
  ItemCollection & {
    categories: FullRepositoryCategory[];
    pageInfo: (pageToLanguage & { language: Language })[];
    directory: (Directory & { directoryPage: Page & { pageInfo: (pageToLanguage & { language: Language })[] } })[];
  };

const PageCollectionUpdate = ({ getLanguageId, toggleToast, uploadFn, page }: { page: props } & WithLanguageProps & WithSnackbarProps & WithUploadFileProps) => {
  const t = useTranslations('AdminCms.page_directoryAndCollection');
  const router = useRouter();
  const [slug, setSlug] = useState(page.path ?? '');
  const [imagePath, setImagePath] = useState<string>('');
  const [open, setOpen] = useState(false);
  const [imagen, setImage] = useState<File[]>([]);
  const [uploadedImages, setUploadedImages] = useState<string[]>([...(page?.image ? [page.image] : [])]);
  const [openFlash, setOpenFlash] = useState(false);

  const [value, setValue] = useState(0);
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const openMenuLang = Boolean(anchorEl);

  const [loading, setLoading] = useState(false);

  const [position, setPosition] = useState(page.position);
  const dialogRef = useRef();
  const [nestedElement, setNestedElement] = useState(page.directory[0]?.pageColletionId);

  const [menuShow, setMenuShow] = useState<boolean>(page.menu ?? false);
  const [emailShow, setEmailShow] = useState<boolean>(page.email ?? false);

  const languageId = getLanguageId();
  const { data: PageData } = api.pages.getAllDirectory.useQuery();
  const translate = useLocalizeOrDefault();

  const { data: languageData } = api.language.getAll.useQuery();

  const [languageInputs, setLanguageInputs] = useState<LanguageInputInfo[]>(
    page.pageInfo.map((info) => {
      return {
        languageId: info.languageId,
        info: { name: info.name, description: info.description }
      };
    }) ?? ([] as LanguageInputInfo[])
  );

  const [languageIds, setLanguageIds] = useState<string[]>([...page?.pageInfo?.map((x) => x.languageId)]);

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
  const handleCloseMenu = () => {
    setAnchorEl(null);
  };

  const OnClickNewValue = (val: string) => {
    setLanguageIds((prev) => [...prev, val]);
    setAnchorEl(null);
  };

  const Update = api.pages.UpdatePage.useMutation();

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
      await Update.mutateAsync({
        pageId: page.id,
        title: 'Page Collection',
        path: slug,
        type: 'COLLECTION',
        deleteImage: !uploadedImages.length,
        image: imageUrl,
        directoryId: nestedElement,
        pageInfo: languageInputs,
        menu: menuShow,
        email: emailShow
      })
        .then(() => {
          router.push('/admin/cms').catch((err) => console.log(err));
        })
        .catch((err) => {
          console.log(err);
        });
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
        messageDialog={t('modalDelete.messageDialog')}
        textButton={t('modalDelete.textButton')}
      />
      <div className="w-full bg-white px-5 pb-10 pt-10 shadow shadow-gray-400">
        {openFlash && <FlashMessage onClose={() => setOpenFlash(false)} open message={t('flashMessage.title')} />}
        <ArticleWithTitle title={t('updatePageCollection')} />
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
            open={openMenuLang}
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
                <PageCollectionInfo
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

        <div>
          <SelectWithTitle
            title={t('menu-item-NestedElement')}
            onChange={(val) => {
              setNestedElement(val);
            }}
            value={nestedElement}
            className="rounded-md border-2 px-4 focus:outline-none "
            id="language-select"
            options={PageDirectoryOptions}
            containerClassName="border-b"
          />
        </div>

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
            control={<Checkbox checked={menuShow} />}
            label={t('checkboxMenu')}
            onChange={(e: any) => setMenuShow(e.target.checked as boolean)}
          />
          <b className="text-[11px]">{t('checkboxMenuDesc')}</b>
          <FormControlLabel
            className="mt-4"
            control={<Checkbox checked={emailShow} />}
            label={t('checkboxEmail')}
            onChange={(e: any) => setEmailShow(e.target.checked as boolean)}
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

export default withSnackbar(withLanguage(withUploadFile(PageCollectionUpdate)));
