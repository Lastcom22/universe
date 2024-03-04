/* eslint-disable @typescript-eslint/no-unsafe-member-access */
import { Button, FormControl, IconButton, Menu, MenuItem, Select, Tooltip } from '@mui/material';
import { api } from '@/utils/api';
import { Checkbox, FormControlLabel, TextField } from '@mui/material';
import { useTranslations } from 'next-intl';
import { CircularProgress } from '@mui/material';
import HelpRoundedIcon from '@mui/icons-material/HelpRounded';
import { useRouter } from 'next/router';
import AddIcon from '@mui/icons-material/Add';
import React, { useState, useMemo, type BaseSyntheticEvent, useEffect } from 'react';
import withUploadFile, { type WithUploadFileProps } from '@/hof/withUploadFile';
import withSnackbar, { type WithSnackbarProps } from '@/hoc/withSnackbar';
import TextFieldWithTitle from '@/components/ui-component/TextFieldWithTitle';
import TitleRequired from '@/components/ui-component/TitleRequired';
import FlashMessage from '@/utils/flash-messages/messages';
import ClearIcon from '@mui/icons-material/Clear';
import withLanguage, { type WithLanguageProps } from '@/hof/withLanguage';
import NotificationInfo, { type NotificationLanguageInputInfo } from '@/components/notification/NotificationInfo';
import { type SelectInput } from '@/components/ui-component/SelectWithTitle';
import { StyledTab, StyledTabs } from '@/components/ui-component/tabs';
import TabPanel, { a11yProps } from '@/components/ui-component/TabPanel';
import { type EdgeConfig } from '@/types/edge_config';

const CreateStatus = ({
  settings,
  toggleToast,
  uploadFn,
  getLanguageId
}: { settings: EdgeConfig } & WithSnackbarProps & WithUploadFileProps & WithLanguageProps) => {
  const languageId = getLanguageId();
  const t = useTranslations('AdminStatus');
  const [openFlash, setOpenFlash] = useState(false);
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [vote, setVote] = useState(false);
  const [hideIdeas, setHideIdeas] = useState(false);
  const [comment, setComment] = useState(false);
  const [contribute, setContribute] = useState(false);
  const [edit, setEdit] = useState(false);
  const [image, setImage] = useState<File[]>([]);
  const [title, setTitle] = useState('');
  const [order, setOrder] = useState(0);
  const [cycleGroup, setCycleGroup] = useState('');

  //settings
  const contributionsActive = settings.abstract.allow_construct_on_ideas === 'true';

  //notifications
  const [languageIds, setLanguageIds] = useState<string[]>([languageId]);

  const [activeNotifications, setActiveNotifications] = useState<boolean>(true);

  const { data: languageData } = api.language.getAll.useQuery();
  const [value, setValue] = useState(0);
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const open = Boolean(anchorEl);

  const [languageInputs, setLanguageInputs] = useState<NotificationLanguageInputInfo[]>([]);

  useEffect(() => {
    setLanguageIds((prev) => [...prev, languageId]);
  }, [languageId]);

  function manageLanguageInputs({
    langId,
    text,
    email,
    subject,
    link
  }: {
    langId: string;
    text?: string;
    email?: string;
    subject?: string;
    link?: string;
  }) {
    const langInputIndex = languageInputs.findIndex((lang) => lang.languageId === langId);

    if (langInputIndex === -1) {
      const input = [
        ...languageInputs,
        { languageId: langId, info: { defaultText: text, defaultEmailText: email, defaultSubject: subject, defaultLink: link } }
      ];
      setLanguageInputs(input);
    } else {
      const newLangInput = {
        languageId: langId,
        info: {
          defaultText: text !== undefined ? text : languageInputs[langInputIndex]?.info.defaultText,
          defaultEmailText: email !== undefined ? email : languageInputs[langInputIndex]?.info.defaultEmailText,
          defaultSubject: subject !== undefined ? subject : languageInputs[langInputIndex]?.info.defaultSubject,
          defaultLink: link !== undefined ? link : languageInputs[langInputIndex]?.info.defaultLink
        }
      };
      const input = [...languageInputs];
      input[langInputIndex] = newLangInput;
      setLanguageInputs(input);
    }
  }

  const languageOptions = useMemo(() => {
    return (
      languageData?.reduce((acc, elem) => {
        return [...acc, ...(languageIds.includes(elem.id) ? [] : [{ value: elem.id, text: elem.name }])];
      }, [] as SelectInput[]) ?? []
    );
  }, [languageData, languageIds]);

  const OnClickNewValue = (val: string) => {
    setLanguageIds((prev) => [...prev, val]);
    setAnchorEl(null);
  };

  const handleClick = (event: React.MouseEvent<HTMLElement>) => {
    setAnchorEl(event.currentTarget);
  };
  const handleClose = () => {
    setAnchorEl(null);
  };

  //status create

  const { data: cycleLifeGroup, isLoading } = api.lifeCycleGroup.getAll.useQuery();

  const saveFn = api.lifeCycle.create.useMutation();

  useMemo(() => {
    if (openFlash) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, [openFlash]);

  const doSave = async () => {
    if (!title || image.length <= 0 || !cycleGroup) {
      setOpenFlash(true);
      return;
    }
    if (
      languageInputs.length === 0 ||
      languageInputs.some(
        (input) =>
          input?.info.defaultText === '<p><br></p>' ||
          !input?.info.defaultText ||
          !input?.info.defaultEmailText ||
          !input?.info.defaultLink ||
          !input?.info.defaultSubject
      )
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
            toggleToast(t('upload_image_error'));
          })
        )[0] ?? '';
    }

    if (withImageSuccess) {
      saveFn
        .mutateAsync({
          languagesInfo: languageInputs,
          name: `${title} status notification`,
          active: activeNotifications,
          title,
          hideIdeas,
          Comment: comment,
          contribute,
          edit,
          order,
          vote,
          LifeCycleGroupId: cycleGroup,
          image: imageUrl
        })
        .then(() => {
          router.back();
        })
        .catch((err) => {
          console.error(err);
        })
        .finally(() => {
          setLoading(false);
        });
    } else {
      setLoading(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex justify-center">
        <CircularProgress />
      </div>
    );
  }

  const onImageUpload = (e: BaseSyntheticEvent) => {
    const value = e.target.files as FileList;

    if (!value) return;

    const fileList = Array.from(value);
    setImage(fileList);
  };

  const removeLanguage = (id: string) => {
    setValue(value - 1);
    setLanguageIds((prev) => prev.filter((x) => x !== id));
    setLanguageInputs((prev) => prev.filter((x) => x.languageId !== id));
  };

  const ITEM_HEIGHT = 48;

  return (
    <>
      <div className="flex w-full items-center justify-center">
        <div className="flex h-full min-h-fit flex-col justify-center bg-white px-5 py-12 sm:w-2/3 sm:gap-4">
          {openFlash && <FlashMessage setOpenFlash={setOpenFlash} open severity="error" title={t('flashMessage.title')} />}
          <h2 className="my-3">{t('createStatus')}</h2>
          <TitleRequired id={'name'} title={t('name')} required noneMargin />
          <TextField
            id="outlined-basic"
            value={title}
            variant="outlined"
            className="w-full"
            onChange={(ev) => setTitle(ev.target.value)}
          />
          <TitleRequired id={'order'} title={t('order')} required noneMargin />
          <TextField
            id="outlined-basic"
            value={order}
            type="number"
            variant="outlined"
            className=" w-full"
            onChange={(ev) => setOrder(parseInt(ev.target.value))}
          />

          <TextFieldWithTitle
            title={t('image')}
            required={true}
            subtitle={t('detailsImage')}
            id="input-file-image-room"
            type={'file'}
            onChange={onImageUpload}
            inputProps={{ multiple: false, accept: ['image/*'] }}
          />

          <FormControl fullWidth>
            <TitleRequired id={'cycleLife'} title={t('CycleGroup')} required />
            <Select
              labelId={`status-label`}
              id={'status'}
              value={cycleGroup}
              label={t('CycleGroup')}
              onChange={(ev) => {
                setCycleGroup(ev.target.value);
              }}
            >
              {cycleLifeGroup?.map((item) => {
                return (
                  <MenuItem key={item.id} value={item.id}>
                    {item.name}
                  </MenuItem>
                );
              })}
            </Select>
          </FormControl>
          <div className="my-4">
            <FormControlLabel
              control={<Checkbox checked={hideIdeas} onChange={(_, checked) => setHideIdeas(checked)} />}
              label={t('hideIdeas')}
            />
          </div>
          <div className="my-4 flex w-1/6 flex-col">
            <TitleRequired id={'Permisos'} title={t('permissions')} required />
            <FormControlLabel control={<Checkbox checked={vote} onChange={(_, checked) => setVote(checked)} />} label={t('vote')} />
            <FormControlLabel
              control={<Checkbox checked={comment} onChange={(_, checked) => setComment(checked)} />}
              label={t('comment')}
            />
            {contributionsActive && (
              <FormControlLabel
                control={<Checkbox checked={contribute} onChange={(_, checked) => setContribute(checked)} />}
                label={t('contribute')}
              />
            )}
            <FormControlLabel control={<Checkbox checked={edit} onChange={(_, checked) => setEdit(checked)} />} label={t('edit')} />
          </div>

          <div className="flex justify-center gap-3">
            <h3 className="">{t('titleNotifications')}</h3>
            <Tooltip data-html="true" title={t('infoNotifications')} placement="top-end" arrow>
              <HelpRoundedIcon className="text-lg text-gray-500" />
            </Tooltip>
          </div>
          <div>
            <div className="flex gap-2">
              <TitleRequired id={'order'} title={t('active')} noneMargin />
              <Checkbox
                className="-mt-2"
                checked={activeNotifications}
                onClick={() => setActiveNotifications((prev) => !prev)}
                title={t('active')}
              />
            </div>

            <div className="w-full bg-white px-5 pb-10 pt-10 shadow shadow-gray-400">
              <div className="flex w-full">
                <StyledTabs value={value} onChange={(e, newVal) => setValue(newVal)}>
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
              </div>

              {languageData
                ?.filter((x) => languageIds.includes(x.id))
                .map((lang, i) => {
                  return (
                    <TabPanel value={value} index={i} key={lang.abbreviation} className="mb-5">
                      <NotificationInfo
                        language={lang}
                        manageValues={manageLanguageInputs}
                        info={languageInputs.find((x) => x.languageId === lang.id)}
                      />
                    </TabPanel>
                  );
                })}
            </div>
          </div>

          <div className="mt-6 flex justify-end gap-4">
            <Button disabled={loading} className="border border-solid border-blue-500" onClick={() => router.back()}>
              {t('cancel')}
            </Button>
            <Button
              disabled={loading}
              variant="contained"
              className="bg-blue-500 text-white hover:bg-blue-800"
              onClick={() => {
                doSave().catch((err) => console.log(err));
              }}
            >
              {t('add')}
            </Button>
          </div>
        </div>
      </div>
      {loading && (
        <div className="fixed left-0 top-0 z-50 flex h-full w-full items-center justify-center bg-black bg-opacity-25">
          <CircularProgress className="text-secondary" />
        </div>
      )}
    </>
  );
};

export default withSnackbar(withLanguage(withUploadFile(CreateStatus)));
