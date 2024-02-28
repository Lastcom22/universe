/* eslint-disable @typescript-eslint/no-unnecessary-type-assertion */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
import withSnackbar, { type WithSnackbarProps } from '@/hoc/withSnackbar';
import withUploadFile, { type WithUploadFileProps } from '@/hof/withUploadFile';
import { api } from '@/utils/api';
import { useTranslations } from 'next-intl';
import { Checkbox, Divider, FormControlLabel, IconButton, Menu, MenuItem } from '@mui/material';
import ClearIcon from '@mui/icons-material/Clear';
import AddIcon from '@mui/icons-material/Add';
import { useRouter } from 'next/router';
import TabPanel, { a11yProps } from '@/components/ui-component/TabPanel';
import { useState, useMemo, type SyntheticEvent, type BaseSyntheticEvent, useCallback, useEffect } from 'react';
import LoadingCircle from '@/components/ui-component/LoadingCircle';
import AutocompleteWithTitle from '@/components/ui-component/AutocompleteWithTitle';
import { type AutocompleteRenderInputParams, TextField } from '@mui/material';
import { type AutocompleteInput } from '@/components/ui-component/AutocompleteWithTitle';
import Button from '@/components/ui-component/Button';
import { RoomAccess } from '@prisma/client';
import RadioButtons, { type RadioButtonInput } from '@/components/ui-component/RadioButtons';
import TextFieldWithTitle from '@/components/ui-component/TextFieldWithTitle';
import withPermission, { type WithPermissionProps } from '@/hof/withPermission';
import NotAuthorized from '@/components/ui-component/NotAuthorized';
import RoomInfo from './RoomInfo';
import withLanguage, { type WithLanguageProps } from '@/hof/withLanguage';
import { type SelectInput } from '../ui-component/SelectWithTitle';
import FlashMessage from '@/utils/flash-messages/messages';
import { StyledTab, StyledTabs } from '../ui-component/tabs';
import { type EdgeConfig } from '@/types/edge_config';

export type RoomLanguageInputInfo = {
  languageId: string;
  info: {
    name: string | undefined;
    description: string | undefined;
    publicDescription: string | undefined;
  };
};

const CreateRoom = ({
  settings,
  toggleToast,
  uploadFn,
  checkPermission,
  getLanguageId
}: {settings: EdgeConfig } & WithSnackbarProps & WithUploadFileProps & WithPermissionProps & WithLanguageProps) => {
  const t = useTranslations('Room');
  const router = useRouter();

  const descriptionRoom = settings.rooms.rooms_description === 'true';

  const languageId = getLanguageId();

  const [accessType, setAccessType] = useState<RoomAccess>(RoomAccess.DIRECT);
  const [loading, setLoading] = useState(false);
  const [autoCompleteValueCategory, setAutoCompleteValueCategory] = useState<AutocompleteInput[]>([]);
  const [secretRoom, setSecretRoom] = useState<string>('false');
  const [image, setImage] = useState<File[]>([]);

  const [withoutExtrafields, setWithoutExtrafields] = useState(false);
  const [freeIdeation, setFreeIdeation] = useState(true);

  const createRoomMutation = api.room.create.useMutation();
  const { data: categoryData } = api.category.getAll.useQuery();
  const { data: languageData } = api.language.getAll.useQuery();

  const [languageInputs, setLanguageInputs] = useState<RoomLanguageInputInfo[]>([]);

  const [languageIds, setLanguageIds] = useState<string[]>([languageId]);

  const [value, setValue] = useState(0);

  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const open = Boolean(anchorEl);

  const [openFlash, setOpenFlash] = useState(false);

  useMemo(() => {
    if (openFlash) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, [openFlash]);

  useEffect(() => {
    setLanguageIds((prev) => [...prev, languageId]);
  }, [languageId]);

  const languageOptions = useMemo(() => {
    return (
      languageData?.reduce((acc, elem) => {
        return [...acc, ...(languageIds.includes(elem.id) ? [] : [{ value: elem.id, text: elem.name }])];
      }, [] as SelectInput[]) ?? []
    );
  }, [languageData, languageIds]);

  const onDeleteCategory = useCallback((val: AutocompleteInput) => {
    setAutoCompleteValueCategory((autoCompleteValue) => autoCompleteValue.filter((cat) => val.id !== cat.id));
  }, []);

  const categoryOptions: AutocompleteInput[] = useMemo(() => {
    return (
      categoryData
        ?.filter((cat) => !cat.contestExclusive)
        .map((category) => {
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

  const createRoom = async () => {
    let imageUrl = '';
    let withImageSuccess = true;

    if (
      accessType === null ||
      secretRoom === '' ||
      languageInputs.length === 0 ||
      languageInputs.some((input) => {
        const isDescriptionInvalid = descriptionRoom && (!input?.info.description || input?.info.description === '<p><br></p>');
        return (
          !input?.info.name ||
          isDescriptionInvalid ||
          !input?.info.publicDescription ||
          input?.info.publicDescription === '<p><br></p>'
        );
      })
    ) {
      setOpenFlash(true);
      return;
    }

    if (image && image.length > 0) {
      imageUrl =
        (
          await uploadFn(image, () => {
            withImageSuccess = false;
            toggleToast(t('upload_image_error'));
          })
        )[0] ?? '';
    }

    if (withImageSuccess) {
      setLoading(true);
      await createRoomMutation
        .mutateAsync({
          languagesInfo: languageInputs,
          image: imageUrl,
          freeIdeation,
          withoutExtrafields,
          access: accessType,
          secret: secretRoom === 'true',
          categories: autoCompleteValueCategory.map((cat) => cat.id)
        })
        .then((room) => {
          router.push(`/rooms/${room.id}/view`).catch((err) => console.log(err));
        })
        .catch((err) => {
          toggleToast(t('create_room_error'));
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
    const langInputIndex = languageInputs.findIndex((lang) => lang.languageId === langId);

    if (langInputIndex === -1) {
      const input = [
        ...languageInputs,
        {
          languageId: langId,
          info: {
            name: name,
            description: description,
            publicDescription: publicDescription
          }
        }
      ];
      setLanguageInputs(input);
    } else {
      const newLangInput = {
        languageId: langId,
        info: {
          name: name !== undefined ? name : languageInputs[langInputIndex]?.info.name,
          description: description !== undefined ? description : languageInputs[langInputIndex]?.info.description,
          publicDescription: publicDescription !== undefined ? publicDescription : languageInputs[langInputIndex]?.info.publicDescription
        }
      };

      const input = [...languageInputs];
      input[langInputIndex] = newLangInput;
      setLanguageInputs(input);
    }
  }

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
  const handleClose = () => {
    setAnchorEl(null);
  };
  const ITEM_HEIGHT = 48;

  const isAllowed = checkPermission('create_room');

  return (
    <>
      {isAllowed === false && <NotAuthorized />}
      {isAllowed && (
        <>
          {openFlash && <FlashMessage setOpenFlash={setOpenFlash} open={true} severity="error" title={t('flashMessage.title')} />}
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
                  <IconButton onClick={handleClick}>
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
                  setAutoCompleteValueCategory(value as AutocompleteInput[]);
                }}
                onDelete={onDeleteCategory}
                isOptionEqualToValue={(props, value) => value.id === props.id}
                multiple={true}
                options={categoryOptions}
                renderInput={(params: AutocompleteRenderInputParams) => <TextField {...params} label={t('category.description')} />}
                containerClassName=""
              />
              <TextFieldWithTitle
                title={t('image.title')}
                subtitle={t('image.subtitle')}
                required={false}
                id="input-file-image-room"
                type={'file'}
                onChange={onImageUpload}
                inputProps={{ multiple: false, accept: ['image/*'] }}
              />
              <RadioButtons
                containerClassName="mb-3 border-b"
                options={roomAccessTypes}
                title={t('access.title')}
                required={true}
                defaultValue={'false'}
                row
                id={'title-secret-room'}
                value={accessType}
                onChange={(ev, val) => setAccessType(val as RoomAccess)}
              />
              <RadioButtons
                options={secretRoomSelect}
                title={t('secret.title')}
                required={true}
                defaultValue={'false'}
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

              <div className="flex flex-1 flex-row justify-end">
                <Button
                  classButton="w-56 mt-5 text-white max-sm:w-full "
                  label={t('save')}
                  onClick={() => {
                    createRoom().catch((err) => console.log(err));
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

export default withSnackbar(withUploadFile(withPermission(withLanguage(CreateRoom))));
