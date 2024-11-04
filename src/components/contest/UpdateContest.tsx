/* eslint-disable @typescript-eslint/no-unnecessary-type-assertion */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
import React, { useRef, useState, type SyntheticEvent, type BaseSyntheticEvent, useMemo, useEffect, useCallback } from 'react';
import { useTranslations } from 'next-intl';
import { api } from '@/utils/api';
import InputText from '@/components/ui-component/InputText';
import SelectWithTitle from '@/components/ui-component/SelectWithTitle';
import Button from '@/components/ui-component/Button';
import TextFieldWithTitle from '@/components/ui-component/TextFieldWithTitle';
import { type AutocompleteRenderInputParams, TextField, CircularProgress } from '@mui/material';
import 'react-quill/dist/quill.snow.css';
import { useRouter } from 'next/router';
import { IconButton, Menu, MenuItem } from '@mui/material';
import ClearIcon from '@mui/icons-material/Clear';
import AddIcon from '@mui/icons-material/Add';
import TabPanel, { a11yProps } from '@/components/ui-component/TabPanel';
import { StyledTabs, StyledTab } from '../ui-component/tabs';
import AutocompleteWithTitle from '@/components/ui-component/AutocompleteWithTitle';
import { type AutocompleteInput } from '@/components/ui-component/AutocompleteWithTitle';
import { ContestVisibility, type Language } from '@prisma/client';
import { type SelectInput } from '@/components/ui-component/SelectWithTitle';
import { type RadioButtonInput } from '@/components/ui-component/RadioButtons';
import RadioButtons from '@/components/ui-component/RadioButtons';
import { FILETYPES_DOC } from '@/utils/config';
import LoadingCircle from '@/components/ui-component/LoadingCircle';
import withSnackbar, { type WithSnackbarProps } from '@/hoc/withSnackbar';
import withUploadFile, { type WithUploadFileProps } from '@/hof/withUploadFile';
import withPermission, { type WithPermissionProps } from '@/hof/withPermission';
import withLanguage, { type WithLanguageProps } from '@/hof/withLanguage';
import NotAuthorized from '@/components/ui-component/NotAuthorized';
import ContestInfo from './ContestInfo';
import { type ContestLanguageInputInfo } from './ContestInfo';
import { type ContestUpdateType } from '@/pages/contests/[id]/update';
import ModalConfirmationDelete from '../ui-component/ModalConfirmationDelete';
import InputFieldWithTitle from '../ui-component/InputFieldWithTitle';
import FlashMessage from '@/utils/flash-messages/messages';
import { type EdgeConfig } from '@/types/edge_config';
import withNotificationCreateContest, { type WithNotificationContestProps } from '@/hof/withNotificationContest';
import { DateZoneTime } from '@/utils/dates/dateContest';

const UpdateContest = ({
  setting,
  contest,
  languageData,
  toggleToast,
  uploadFn,
  checkPermission,
  getLanguageId,
  createNotificationsContest
}: { contest: ContestUpdateType; setting: EdgeConfig; languageData: Language[] } & WithSnackbarProps &
  WithUploadFileProps &
  WithPermissionProps &
  WithLanguageProps &
  WithNotificationContestProps) => {
  const t = useTranslations('Contest');
  const disabledRoom = setting.rooms.disabled === 'true';

  const router = useRouter();
  const language = getLanguageId();

  const roomDescriptions = setting.contest.contest_description === 'true';

  const updateContestMutation = api.contest.update.useMutation();
  const { data: roomData, isLoading: roomLoading } = api.room.getAll.useQuery({});
  const { data: categoryData, isLoading: categoriesIsLoading } = api.category.getAllAvailableForContests.useQuery();

  const [roomsList] = roomLoading ? [[], 0] : roomData ?? [[], 0];
  const [languageInputs, setLanguageInputs] = useState<ContestLanguageInputInfo[]>(
    contest.contestInfo.map((x) => {
      return {
        languageId: x.languageId,
        info: { title: x.title ?? '', description: x.description ?? '', additionalInformation: x.additionalInformation ?? '' }
      };
    })
  );

  const categoryOptions: AutocompleteInput[] = useMemo(() => {
    return (
      categoryData?.map((category) => {
        return { id: category.id, label: category.name };
      }) ?? []
    );
  }, [categoryData]);

  const rooms: SelectInput[] = useMemo(() => {
    return (
      roomsList?.reduce((acc, item) => {
        return [
          ...acc,
          { value: item.id, text: item.roomInfo.find((x) => x.languageId === language)?.name ?? item.roomInfo[0]?.name ?? '' }
        ];
      }, [] as SelectInput[]) ?? []
    );
  }, [roomsList, language]);

  const visibilities: RadioButtonInput[] = useMemo(() => {
    return [
      {
        value: ContestVisibility.PRIVATE,
        text: t('visibility.private')
      },
      {
        value: ContestVisibility.PUBLIC,
        text: t('visibility.public')
      }
    ];
  }, [t]);

  const privateIdeationSelect: RadioButtonInput[] = useMemo(() => {
    return [
      {
        value: 'true',
        text: t('privateIdeation.true')
      },
      {
        value: 'false',
        text: t('privateIdeation.false')
      }
    ];
  }, [t]);

  const startDate = useRef<HTMLInputElement>(null);
  const voteDate = useRef<HTMLInputElement>(null);
  const deliberationDate = useRef<HTMLInputElement>(null);
  const endDate = useRef<HTMLInputElement>(null);
  const [room, setRoom] = useState<string>(contest.roomId ?? '');
  const [visibility, setVisibility] = useState<string>(contest.visibility);
  const [privateIdeation, setPrivateIdeation] = useState<string>(contest.privateIdeation.toString());
  const [openFlash, setOpenFlash] = useState(false);
  const [toAddCategories, setToAddCategories] = useState<AutocompleteInput[]>([]);
  const [deletedCategories, setDeletedCategories] = useState<AutocompleteInput[]>([]);

  const [loading, setLoading] = useState(false);
  const [autoCompleteValueCategory, setAutoCompleteValueCategory] = useState<AutocompleteInput[]>(
    contest.categories.map((x) => {
      return { id: x.id, label: x.name };
    })
  );

  const dialogRef = useRef();
  const [open, setOpen] = useState(false);
  const [imagePath, setImagePath] = useState<string>('');
  const [image, setImage] = useState<File[]>([]);
  const [uploadedImages, setUploadedImages] = useState<string[]>([...(contest?.image ? [contest.image] : [])]);

  const [legalBases, setLegalBases] = useState<File[]>([]);

  const [languageIds, setLanguageIds] = useState<string[]>(contest?.contestInfo?.map((x) => x.languageId) ?? []);

  const [value, setValue] = useState(0);

  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const openTab = Boolean(anchorEl);

  useEffect(() => {
    setLanguageIds((prev) => [...prev, ...(contest?.contestInfo?.map((x) => x.languageId) ?? [])]);
  }, [contest]);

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

  const deleteCategory = useCallback((val: AutocompleteInput) => {
    setDeletedCategories((prev) => [...prev, val]);
    setAutoCompleteValueCategory((autoCompleteValue) => autoCompleteValue.filter((filterCategories) => val.id !== filterCategories.id));
  }, []);

  const addCategory = useCallback((val: AutocompleteInput | AutocompleteInput[]) => {
    const newCategory = !Array.isArray(val) ? [val] : val;
    setToAddCategories(newCategory);
    setAutoCompleteValueCategory(newCategory);
  }, []);

  const updateContest = async () => {
    setLoading(true);
    let imageUrl = '';
    let legalBaseUrl = '';
    let withImageSuccess = true;
    let withLegalBasesSuccess = true;

    if (
      [visibility, startDate.current?.value, endDate.current?.value].some((value) => !value) ||
      languageInputs.some(
        (langInput) =>
          langInput.info.title === undefined ||
          (roomDescriptions && (langInput.info.description === undefined || langInput.info.description === '<p><br></p>'))
      )
    ) {
      setOpenFlash(true);
      setLoading(false);
      return;
    }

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

    if (legalBases && legalBases.length > 0) {
      legalBaseUrl =
        (
          await uploadFn(legalBases, () => {
            withLegalBasesSuccess = false;
            setLoading(false)
            toggleToast(t('upload_legal_bases_error'));
          })
        )[0] ?? '';
    }

    const now = new Date();
    const week = new Date();
    week.setDate(now.getDate() + 7);

    if (withImageSuccess && withLegalBasesSuccess) {
      updateContestMutation.reset();
      await updateContestMutation
        .mutateAsync({
          languagesInfo: languageInputs,
          image: imageUrl || contest.image || undefined,
          legalBases: legalBaseUrl,
          roomId: room,
          deleteImage: !uploadedImages.length,
          listToDeleteCategories: deletedCategories.map((cat) => cat.id),
          listToAddCategories: toAddCategories.map((cat) => cat.id),
          startDate: startDate.current?.value ? new Date(startDate.current.value) : now,
          endDate: endDate.current?.value ? new Date(endDate.current.value) : week,
          voteDate: voteDate.current?.value ? new Date(voteDate.current?.value) : undefined,
          deliberationDate: deliberationDate.current?.value ? new Date(deliberationDate.current?.value) : undefined,
          visibility: visibility === 'PUBLIC' ? ContestVisibility.PUBLIC : ContestVisibility.PRIVATE,
          privateIdeation: privateIdeation === 'true',
          id: contest.id
        })
        .then((contest) => {
          createNotificationsContest();
          router.push(`/contests/${contest.id}/view`).catch((err) => console.log(err));
        })
        .catch((err) => console.log(err))
        .finally(() => setLoading(false));
    } else {
      toggleToast(t('update_contest_error'));
      console.log({ withImageSuccess, withLegalBasesSuccess });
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

  const onLegalBasesUpload = (e: BaseSyntheticEvent) => {
    const value = e.target.files as FileList;

    if (!value) return;

    const fileList = Array.from(value);
    setLegalBases(fileList);
  };

  function manageLanguageInputs({
    langId,
    title,
    description,
    additionalInformation
  }: {
    langId: string;
    title?: string;
    description?: string;
    additionalInformation?: string;
  }) {
    const langInputIndex = languageInputs.findIndex((lang) => lang.languageId === langId);

    if (langInputIndex === -1) {
      const input = [
        ...languageInputs,
        {
          languageId: langId,
          info: {
            title: title,
            description: description,
            additionalInformation: additionalInformation
          }
        }
      ];
      setLanguageInputs(input);
    } else {
      const newLangInput = {
        languageId: langId,
        info: {
          title: title !== undefined ? title : languageInputs[langInputIndex]?.info.title,
          description: description !== undefined ? description : languageInputs[langInputIndex]?.info.description,
          additionalInformation:
            additionalInformation !== undefined ? additionalInformation : languageInputs[langInputIndex]?.info.additionalInformation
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

  const handleClickMenu = (event: React.MouseEvent<HTMLElement>) => {
    setAnchorEl(event.currentTarget);
  };

  const handleCloseMenu = () => {
    setAnchorEl(null);
  };
  const ITEM_HEIGHT = 48;

  const removeLanguage = (id: string) => {
    setLanguageIds((prev) => prev.filter((x) => x !== id));
    setLanguageInputs((prev) => prev.filter((x) => x.languageId !== id));
  };

  const isAllowed = checkPermission('update_contest');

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
                              <IconButton onClick={() => removeLanguage(lang.id)}>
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
                  open={openTab}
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
                      <ContestInfo
                        setting={setting}
                        language={lang}
                        manageValues={manageLanguageInputs}
                        removeLanguage={removeLanguage}
                        info={languageInputs.find((x) => x.languageId === lang.id)}
                      />
                    </TabPanel>
                  );
                })}
              <div className="mb-2 border-b">
                <AutocompleteWithTitle
                  title={t('category.title')}
                  id="category-of-contest"
                  value={autoCompleteValueCategory}
                  onChange={(event: SyntheticEvent, value: (string | AutocompleteInput) | (string | AutocompleteInput)[] | null) => {
                    addCategory(value as AutocompleteInput[]);
                  }}
                  onDelete={deleteCategory}
                  isOptionEqualToValue={(props, value) => value.id === props.id}
                  multiple={true}
                  loading={categoriesIsLoading}
                  options={categoryOptions}
                  renderInput={(params: AutocompleteRenderInputParams) => (
                    <TextField
                      {...params}
                      InputProps={{
                        ...params.InputProps,
                        endAdornment: (
                          <React.Fragment>
                            {categoriesIsLoading ? <CircularProgress color="inherit" size={20} /> : null}
                            {params.InputProps.endAdornment}
                          </React.Fragment>
                        )
                      }}
                      label={t('category.description')}
                    />
                  )}
                  containerClassName=""
                />
              </div>
              {!disabledRoom && (
                <SelectWithTitle
                  title={t('room.title')}
                  label={t('room.description')}
                  required={false}
                  className="rounded-md border-2 px-4 focus:outline-none "
                  id="room-select"
                  options={rooms}
                  containerClassName="border-b"
                  subtitle={t('room.subtitle')}
                  value={room}
                  onChange={(val) => {
                    setRoom(val);
                  }}
                />
              )}
              <RadioButtons
                options={visibilities}
                title={t('visibility.title')}
                required={true}
                id={'title-visibilities-id'}
                defaultValue={ContestVisibility.PRIVATE}
                row
                value={visibility}
                onChange={(ev, val) => setVisibility(val)}
                subtitle={t('visibility.subtitle')}
              />
              <RadioButtons
                containerClassName="mt-5"
                options={privateIdeationSelect}
                title={t('privateIdeation.title')}
                required={true}
                id={'title-privateIdeation-id'}
                defaultValue={'true'}
                row
                value={privateIdeation}
                onChange={(ev, val) => setPrivateIdeation(val)}
                subtitle={t('privateIdeation.subtitle')}
              />
              <InputFieldWithTitle
                title={t('addImage.title')}
                required={false}
                id="input-file-image-contest"
                type={'file'}
                onChange={onImageUpload}
                inputProps={{ multiple: false, accept: ['image/*'] }}
                images={uploadedImages}
                removeImgCallback={removeImgCallback}
              />

              <TextFieldWithTitle
                title={t('addLegalBases.title')}
                required={false}
                id="input-file-legalBases-contest"
                type={'file'}
                onChange={onLegalBasesUpload}
                inputProps={{
                  multiple: false,
                  accept: FILETYPES_DOC
                }}
              />
              <div className="flex">
                <div className="mr-2 w-2/4">
                  <InputText
                    title={t('startDate.title')}
                    required={true}
                    id="create-contest-startDate"
                    ref={startDate}
                    className="rounded-md border-2 px-4 py-2 focus:outline-none"
                    type="datetime-local"
                    defaultValue={DateZoneTime({ date: contest.startDate })}
                  />
                </div>
                <div className="ml-2 w-2/4">
                  <InputText
                    title={t('endDate.title')}
                    required={true}
                    id="create-contest-endDate"
                    ref={endDate}
                    className="rounded-md border-2 px-4 py-2 focus:outline-none"
                    type="datetime-local"
                    defaultValue={DateZoneTime({ date: contest.endDate })}
                  />
                </div>
              </div>
              <div className="flex">
                <div className="mr-2 w-2/4">
                  <InputText
                    title={t('voteDate.title')}
                    required={false}
                    id="create-contest-voteDate"
                    ref={voteDate}
                    className="rounded-md border-2 px-4 py-2 focus:outline-none"
                    type="datetime-local"
                    subtitle={t('voteDate.subtitle')}
                    defaultValue={contest.voteDate ? DateZoneTime({ date: contest.voteDate }) : undefined}
                  />
                </div>
                <div className="ml-2 w-2/4">
                  <InputText
                    title={t('deliberationDate.title')}
                    required={false}
                    id="create-contest-deliberationDate"
                    ref={deliberationDate}
                    className="rounded-md border-2 px-4 py-2 focus:outline-none"
                    type="datetime-local"
                    subtitle={t('deliberationDate.subtitle')}
                    defaultValue={contest.deliberationDate ? DateZoneTime({ date: contest.deliberationDate }) : undefined}
                  />
                </div>
              </div>
              <div className="flex w-full flex-1 flex-row justify-end">
                <Button
                  classButton="w-56 text-white"
                  label={t('save')}
                  onClick={() => {
                    updateContest().catch((err) => console.log(err));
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

export default withSnackbar(withUploadFile(withPermission(withNotificationCreateContest(withLanguage(UpdateContest)))));
