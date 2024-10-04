/* eslint-disable @typescript-eslint/no-unnecessary-type-assertion */
import withSnackbar, { type WithSnackbarProps } from '@/hoc/withSnackbar';
import withPermission, { type WithPermissionProps } from '@/hof/withPermission';
import { api } from '@/utils/api';
import { useEffect, useState, useMemo } from 'react';
import NotAuthorized from '../ui-component/NotAuthorized';
import { useTranslations } from 'next-intl';
import TabPanel, { a11yProps } from '@/components/ui-component/TabPanel';
import { useRouter } from 'next/router';
import AddIcon from '@mui/icons-material/Add';
import { IconButton, Menu, MenuItem, Checkbox } from '@mui/material';
import InputText from '../ui-component/InputText';
import NotificationInfo, { type NotificationLanguageInputInfo } from './NotificationInfo';
import Button from '@/components/ui-component/Button';
import { StyledTabs, StyledTab } from '../ui-component/tabs';
import LoadingCircle from '../ui-component/LoadingCircle';
import ClearIcon from '@mui/icons-material/Clear';
import { type SelectInput } from '../ui-component/SelectWithTitle';
import withLanguage, { type WithLanguageProps } from '@/hof/withLanguage';
import ExcludeCategories from '../ui-component/Notification/ExcludeCategories';
import { type AutocompleteInput } from '../ui-component/AutocompleteWithTitle';

const UpdateNotification = ({
  toggleToast,
  checkPermission,
  getLanguageId
}: WithSnackbarProps & WithPermissionProps & WithLanguageProps) => {
  const t = useTranslations('Notification');
  const router = useRouter();
  const id = router.query.id as string;
  const languageId = getLanguageId();

  const { data: notification, isLoading } = api.notification.getById.useQuery({ id: id });
  const { data: languageData } = api.language.getAll.useQuery();
  const updateNotificationMutation = api.notification.update.useMutation();

  const [value, setValue] = useState(0);
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const open = Boolean(anchorEl);

  const [languageInputs, setLanguageInputs] = useState<NotificationLanguageInputInfo[]>(
    notification?.info.map((info) => {
      return {
        languageId: info.languageId,
        info: {
          defaultText: info.defaultText,
          defaultEmailText: info.defaultEmailText,
          defaultLink: info.defaultLink,
          defaultSubject: info.defaultSubject
        }
      };
    }) ?? []
  );

  const [loading, setLoading] = useState(false);
  const [languageIds, setLanguageIds] = useState<string[]>(notification?.info?.map((x) => x.languageId) ?? []);

  const [active, setActive] = useState<boolean>(notification?.active ?? false);
  const [name, setName] = useState<string>(notification?.name ?? '');
  const [diffTime, setDiffTime] = useState<number>(notification?.timeDifference ?? 0);
  const [emailsToExternal, setEmailsToExternal] = useState(notification?.externalEmails ?? '');
  const [toAddCategories, setToAddCategories] = useState<AutocompleteInput[]>([]);
  const [deletedCategories, setDeletedCategories] = useState<AutocompleteInput[]>([]);

  console.log(emailsToExternal);
  useEffect(() => {
    setLanguageIds((prev) => [...prev, ...(notification?.info?.map((x) => x.languageId) ?? [])]);
  }, [notification]);

  useEffect(() => {
    setLanguageInputs(
      notification?.info.map((info) => {
        return {
          languageId: info.languageId,
          info: {
            defaultText: info.defaultText,
            defaultEmailText: info.defaultEmailText,
            defaultLink: info.defaultLink,
            defaultSubject: info.defaultSubject
          }
        };
      }) ?? []
    );
    setName(notification?.name ?? '');
    setActive(notification?.active ?? false);
    setEmailsToExternal(notification?.externalEmails ?? '');
  }, [notification]);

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

  const updateNotification = () => {
    updateNotificationMutation.reset();
    setLoading(true);
    updateNotificationMutation
      .mutateAsync({
        code: notification?.code || '',
        name: name,
        languagesInfo: languageInputs,
        active: active,
        emailsToExternal: emailsToExternal,
        timeDifference: diffTime,
        id: id,
        listToDeleteCategories: deletedCategories.map((cat) => cat.id),
        listToAddCategories: toAddCategories.map((cat) => cat.id)
      })
      .then(() => {
        router.push(`/admin/config/notifications/${id}/view`).catch((err) => console.log(err));
      })
      .catch((err) => {
        toggleToast(t('create_notification_error'));
        console.log(err);
      })
      .finally(() => setLoading(false));
  };

  const removeLanguage = (id: string) => {
    setValue(value - 1);
    setLanguageIds((prev) => prev.filter((x) => x !== id));
    setLanguageInputs((prev) => prev.filter((x) => x.languageId !== id));
  };

  const isAllowed = checkPermission('update_notification');

  if (isLoading) {
    return <>...</>;
  }

  const ITEM_HEIGHT = 48;

  return (
    <>
      {!isAllowed && <NotAuthorized />}
      {isAllowed && (
        <div className="w-full">
          <div className="pb-10">
            <h2>
              {notification?.code}
              <Checkbox checked={active} onClick={() => setActive((prev) => !prev)} title={active ? t('active') : t('deactivated')} />
            </h2>
          </div>
          <div className="w-full bg-white px-5 pb-10 pt-10 shadow shadow-gray-400">
            <div className="flex w-full">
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
            <InputText
              title={t('name.title')}
              required={true}
              id="create-notification-name"
              value={name}
              onChange={(val: string) => setName(val)}
              className="cursor-pointer rounded-md bg-inherit px-4 py-2 focus:outline-none"
              type="search"
              placeholder={t('name.description')}
            />
            {notification?.code === 'NoticePriorToStartContest' ||
              (notification?.code === 'AdvanceNoticeAtTheEndOfTheContest' && (
                <InputText
                  title={t('diffTime.title')}
                  required={true}
                  id="create-notification-diffTime"
                  value={diffTime as unknown as string}
                  onChange={(val: string) => setDiffTime(parseInt(val))}
                  className="cursor-pointer rounded-md bg-inherit px-4 py-2 focus:outline-none"
                  type="number"
                  placeholder={t('diffTime.description')}
                />
              ))}
            {notification?.code === 'NotificationToExternalExperts' && (
              <>
                <InputText
                  title={t('EmailsToExternalExperts.title')}
                  required={true}
                  id="create-notification-userExter"
                  value={emailsToExternal}
                  onChange={(val: string) => setEmailsToExternal(val)}
                  className="cursor-pointer rounded-md bg-inherit px-4 py-2 focus:outline-none"
                  type="text"
                  subtitle={t('EmailsToExternalExperts.description')}
                />
                <ExcludeCategories
                  setDeletedCategories={setDeletedCategories}
                  setToAddCategories={setToAddCategories}
                  notification={notification}
                />
              </>
            )}
            <div className="flex w-full flex-1 flex-row justify-end">
              <Button
                classButton="w-56 text-white"
                label={t('save')}
                onClick={() => {
                  updateNotification();
                }}
              />
            </div>
          </div>
        </div>
      )}
      {loading && <LoadingCircle />}
    </>
  );
};

export default withSnackbar(withLanguage(withPermission(UpdateNotification)));
