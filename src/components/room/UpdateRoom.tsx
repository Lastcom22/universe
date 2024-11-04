/* eslint-disable @typescript-eslint/no-unnecessary-type-assertion */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
import withSnackbar, { type WithSnackbarProps } from '@/hoc/withSnackbar';
import withUploadFile, { type WithUploadFileProps } from '@/hof/withUploadFile';
import { api } from '@/utils/api';
import { useTranslations } from 'next-intl';
import { useRouter } from 'next/router';
import { useState, useMemo, type SyntheticEvent, type BaseSyntheticEvent, useCallback, useEffect, useRef } from 'react';
import LoadingCircle from '@/components/ui-component/LoadingCircle';
import AutocompleteWithTitle from '@/components/ui-component/AutocompleteWithTitle';
import { type AutocompleteRenderInputParams, TextField, FormControlLabel, Checkbox, Divider } from '@mui/material';
import { type AutocompleteInput } from '@/components/ui-component/AutocompleteWithTitle';
import Button from '@/components/ui-component/Button';
import { type Language, RoomAccess } from '@prisma/client';
import RadioButtons, { type RadioButtonInput } from '@/components/ui-component/RadioButtons';
import withPermission, { type WithPermissionProps } from '@/hof/withPermission';
import NotAuthorized from '@/components/ui-component/NotAuthorized';
import RoomInfo from './RoomInfo';
import { type RoomLanguageInputInfo } from './CreateRoom';
import InputFieldWithTitle from '../ui-component/InputFieldWithTitle';
import ModalConfirmationDelete from '../ui-component/ModalConfirmationDelete';
import { type SelectInput } from '../ui-component/SelectWithTitle';
import withLanguage, { type WithLanguageProps } from '@/hof/withLanguage';
import { IconButton, Menu, MenuItem } from '@mui/material';
import ClearIcon from '@mui/icons-material/Clear';
import AddIcon from '@mui/icons-material/Add';
import TabPanel, { a11yProps } from '@/components/ui-component/TabPanel';
import { StyledTab, StyledTabs } from '../ui-component/tabs';
import FlashMessage from '@/utils/flash-messages/messages';
import { type EdgeConfig } from '@/types/edge_config';

const UpdateRoom = ({
  toggleToast,
  settings,
  languageData,
  uploadFn,
  checkPermission,
  getLanguageId
}: { settings: EdgeConfig; languageData: Language[] } & WithSnackbarProps &
  WithUploadFileProps &
  WithPermissionProps &
  WithLanguageProps) => {
  const t = useTranslations('Room');
  const router = useRouter();
  const language = getLanguageId();
  const descriptionRoom = settings.rooms.rooms_description === 'true';

  const id = router.query.id as string;
  const { data: room } = api.room.get.useQuery({ id: id });
  const updateRoomMutation = api.room.update.useMutation();
  const { data: categoryData } = api.category.getAllAvailableForRoom.useQuery();

  const [accessType, setAccessType] = useState<RoomAccess>(room?.access ?? RoomAccess.DIRECT);
  const [loading, setLoading] = useState(false);
  const [secretRoom, setSecretRoom] = useState<string>(room?.secret.toString() ?? 'false');

  const dialogRef = useRef();
  const [open, setOpen] = useState(false);
  const [openFlash, setOpenFlash] = useState(false);
  const [imagePath, setImagePath] = useState<string>('');
  const [image, setImage] = useState<File[]>([]);
  const [uploadedImages, setUploadedImages] = useState<string[]>([...(room?.image ? [room.image] : [])]);

  const [withoutExtrafields, setWithoutExtrafields] = useState(room?.withoutExtrafields ?? false);
  const [freeIdeation, setFreeIdeation] = useState(room?.freeIdeation ?? false);

  const [toAddCategories, setToAddCategories] = useState<AutocompleteInput[]>([]);
  const [deletedCategories, setDeletedCategories] = useState<AutocompleteInput[]>([]);

  const [languageInputs, setLanguageInputs] = useState<RoomLanguageInputInfo[]>(
    room?.roomInfo.map((info) => {
      return {
        languageId: info.languageId,
        info: { name: info.name, description: info.description, publicDescription: info.publicDescription ?? '' }
      };
    }) ?? ([] as RoomLanguageInputInfo[])
  );
  const [autoCompleteValueCategory, setAutoCompleteValueCategory] = useState<AutocompleteInput[]>(
    room?.categories.map((x) => {
      return { id: x.id, label: x.name };
    }) ?? ([] as AutocompleteInput[])
  );

  const [languageIds, setLanguageIds] = useState<string[]>(room?.roomInfo?.map((x) => x.languageId) ?? []);
  const [value, setValue] = useState(0);

  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const openMenu = Boolean(anchorEl);

  useEffect(() => {
    setLanguageIds((prev) => [...prev, ...(room?.roomInfo?.map((x) => x.languageId) ?? [])]);
  }, [room]);

  useMemo(() => {
    if (openFlash) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, [openFlash]);

  const languageOptions = useMemo(() => {
    return (
      languageData?.reduce((acc, elem) => {
        return [...acc, ...(languageIds.includes(elem.id) ? [] : [{ value: elem.id, text: elem.name }])];
      }, [] as SelectInput[]) ?? []
    );
  }, [languageData, languageIds]);

  useEffect(() => {
    setLanguageInputs(
      room?.roomInfo.map((info) => {
        return {
          languageId: info.languageId,
          info: { name: info.name, description: info.description, publicDescription: info.publicDescription ?? '' }
        };
      }) ?? ([] as RoomLanguageInputInfo[])
    );
    setAutoCompleteValueCategory(
      room?.categories.map((x) => {
        return { id: x.id, label: x.name };
      }) ?? ([] as AutocompleteInput[])
    );
    setAccessType(room?.access ?? RoomAccess.DIRECT);
    setSecretRoom(room?.secret.toString() ?? 'false');
    setFreeIdeation(room?.freeIdeation ?? false);
    setWithoutExtrafields(room?.withoutExtrafields ?? false);
  }, [room]);

  const deleteCategory = useCallback((val: AutocompleteInput) => {
    setDeletedCategories((prev) => [...prev, val]);
    setAutoCompleteValueCategory((autoCompleteValue) => autoCompleteValue.filter((filterCategories) => val.id !== filterCategories.id));
  }, []);

  const addCategory = useCallback((val: AutocompleteInput | AutocompleteInput[]) => {
    const newCategory = !Array.isArray(val) ? [val] : val;
    setToAddCategories(newCategory);
    setAutoCompleteValueCategory(newCategory);
  }, []);

  const categoryOptions: AutocompleteInput[] = useMemo(() => {
    return (
      categoryData?.map((category) => {
        return { id: category.id, label: category.name };
      }) ?? []
    );
  }, [categoryData]);

  const secretRoomSelect: RadioButtonInput[] = useMemo(() => {
    return [
      {
        value: 'true',
        text: t('secret.true')
      },
      {
        value: 'false',
        text: t('secret.false')
      }
    ];
  }, [t]);

  const roomAccessTypes: RadioButtonInput[] = useMemo(() => {
    return [
      { value: RoomAccess.DIRECT, text: t('access.direct') },
      { value: RoomAccess.INVITATION, text: t('access.invitation') },
      { value: RoomAccess.PETITION, text: t('access.petition') }
    ];
  }, [t]);

  const updateRoom = async () => {
    if (
      accessType === null ||
      secretRoom === '' ||
      languageInputs.length === 0 ||
      languageInputs.some((input) => {
        const isDescriptionInvalid = descriptionRoom && (!input?.info.description || input?.info.description === '<p><br></p>');
        return (
          !input?.info.name || isDescriptionInvalid || !input?.info.publicDescription || input?.info.publicDescription === '<p><br></p>'
        );
      })
    ) {
      setOpenFlash(true);
      return;
    }

    setLoading(true);
    let imageUrl = '';
    let withImageSuccess = true;

    if (image && image.length > 0) {
      imageUrl =
        (
          await uploadFn(image, () => {
            withImageSuccess = false;
            setLoading(false)
            toggleToast(t('upload_image_error'));
          })
        )[0] ?? '';
    }
    if (withImageSuccess) {
      await updateRoomMutation
        .mutateAsync({
          languagesInfo: languageInputs,
          image: imageUrl,
          withoutExtrafields,
          deleteImage: !uploadedImages.length,
          freeIdeation,
          access: accessType,
          secret: secretRoom === 'true',
          listToDeleteCategories: deletedCategories.map((cat) => cat.id),
          listToAddCategories: toAddCategories.map((cat) => cat.id),
          id: id
        })
        .then((room) => router.push(`/rooms/${room.id}/view`))
        .catch((err) => {
          toggleToast(t('update_room_error'));
          console.log(err);
        })
        .finally(() => setLoading(false));
    }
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

  function manageLanguageInputs({
    langId,
    name,
    description,
    publicDescription
  }: {
    langId: string;
    name?: string;
    description?: string;
    publicDescription?: string;
  }) {
    const langInput = languageInputs.find((lang) => lang.languageId === langId);

    if (!langInput) {
      const input = [
        ...languageInputs,
        { languageId: langId, info: { name: name, description: description, publicDescription: publicDescription } }
      ];
      setLanguageInputs(input);
    } else {
      const newLangInput = {
        languageId: langInput.languageId,
        info: {
          name: name ?? langInput.info.name,
          description: description ?? langInput.info.description,
          publicDescription: publicDescription ?? langInput.info.publicDescription
        }
      };
      const inputClean = languageInputs.filter((lang) => lang.languageId !== langId);
      const input = [...inputClean, newLangInput];
      setLanguageInputs(input);
    }
  }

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

  const OnClickNewValue = (val: string) => {
    setLanguageIds((prev) => [...prev, val]);
    setAnchorEl(null);
  };

  const handleClick = (event: React.MouseEvent<HTMLElement>) => {
    setAnchorEl(event.currentTarget);
  };

  const removeLanguage = (id: string) => {
    setValue(value - 1);
    setLanguageIds((prev) => prev.filter((x) => x !== id));
    setLanguageInputs((prev) => prev.filter((x) => x.languageId !== id));
  };
  const handleCloseMenu = () => {
    setAnchorEl(null);
  };
  const ITEM_HEIGHT = 48;

  const isAllowed = checkPermission('update_room');

  return (
    <>
      {!isAllowed && <NotAuthorized />}
      {isAllowed && (
        <>
          {openFlash && <FlashMessage onClose={() => setOpenFlash(false)} open message={t('flashMessage.title')} />}
          <ModalConfirmationDelete
            ref={dialogRef}
            open={open}
            closeModal={handleClose}
            onConfirm={deleteImage}
            messageDialog={t('modalDelete.messageDialog')}
            textButton={t('modalDelete.textButton')}
          />
          <div className="flex justify-center">
            <div className="w-full bg-white px-5 pb-10 pt-10 shadow shadow-gray-400 sm:w-4/6">
              <StyledTabs value={value} onChange={(e, newVal) => setValue(newVal as number)}>
                {languageData
                  ?.filter((x) => languageIds.includes(x.id))
                  .map((lang, i) => {
                    return (
                      <StyledTab
                        label={
                          <div>
                            <span>{lang.name}</span>
                            {lang.id !== language ? (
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
                  <IconButton onClick={handleClick}>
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
              </StyledTabs>

              {languageData
                ?.filter((x) => languageIds.includes(x.id))
                .map((lang, i) => {
                  return (
                    <TabPanel value={value} index={i} key={lang.abbreviation} className="mb-5">
                      <div key={`${lang.id}`}>
                        <RoomInfo
                          settings={settings}
                          language={lang}
                          manageValues={manageLanguageInputs}
                          info={languageInputs.find((x) => x.languageId === lang.id)}
                        />
                      </div>
                    </TabPanel>
                  );
                })}
              <AutocompleteWithTitle
                title={t('category.title')}
                id="category-of-room"
                value={autoCompleteValueCategory}
                onChange={(event: SyntheticEvent, value: (string | AutocompleteInput) | (string | AutocompleteInput)[] | null) => {
                  addCategory(value as AutocompleteInput[]);
                }}
                onDelete={deleteCategory}
                isOptionEqualToValue={(props, value) => value.id === props.id}
                multiple={true}
                options={categoryOptions}
                renderInput={(params: AutocompleteRenderInputParams) => <TextField {...params} label={t('category.description')} />}
                containerClassName=""
              />
              <InputFieldWithTitle
                title={t('image.title')}
                required={false}
                id="input-file-image-room"
                type={'file'}
                onChange={onImageUpload}
                inputProps={{ multiple: false, accept: ['image/*'] }}
                images={uploadedImages}
                removeImgCallback={removeImgCallback}
              />
              <RadioButtons
                containerClassName="mb-3 border-b"
                options={roomAccessTypes}
                title={t('access.title')}
                required={true}
                row
                id={'title-secret-room'}
                value={accessType}
                onChange={(ev, val) => setAccessType(val as RoomAccess)}
              />
              <RadioButtons
                options={secretRoomSelect}
                title={t('secret.title')}
                required={true}
                row
                id={'title-secret-room'}
                value={secretRoom}
                onChange={(ev, val) => setSecretRoom(val)}
              />
              <div className="mt-4">
                <Divider />
                <FormControlLabel
                  control={<Checkbox checked={freeIdeation} onChange={(_, checked) => setFreeIdeation(checked)} />}
                  label={t('freeIdeation.title')}
                />
              </div>
              <FormControlLabel
                control={<Checkbox checked={withoutExtrafields} onChange={(_, checked) => setWithoutExtrafields(checked)} />}
                label={t('withoutExtrafields.title')}
              />
              <div className="flex justify-end">
                <Button
                  classButton="w-56 text-white"
                  label={t('save')}
                  onClick={() => {
                    updateRoom().catch((err) => console.log(err));
                  }}
                />
              </div>
            </div>
          </div>
          {loading && <LoadingCircle />}
        </>
      )}
    </>
  );
};

export default withSnackbar(withUploadFile(withLanguage(withPermission(UpdateRoom))));
