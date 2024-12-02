/* eslint-disable @typescript-eslint/no-unsafe-assignment */
import { useEffect, useState, useMemo } from 'react';
import { useTranslations } from 'next-intl';
import { useRouter } from 'next/router';
import { Checkbox } from '@mui/material';

import withSnackbar, { type WithSnackbarProps } from '@/hoc/withSnackbar';
import withPermission, { type WithPermissionProps } from '@/hof/withPermission';
import { api } from '@/utils/api';
import TabPanel from '@/components/ui-component/TabPanel';
import Button from '@/components/ui-component/Button';
import withLanguage, { type WithLanguageProps } from '@/hof/withLanguage';
import LanguageTabs from '@/components/ui-component/LanguageTabs';
import InputText from '@/components/ui-component/InputText';
import { type SelectInput } from '@/components/ui-component/SelectWithTitle';
import { type AutocompleteInput } from '@/components/ui-component/AutocompleteWithTitle';
import NotAuthorized from '@/components/ui-component/NotAuthorized';
import ExcludeCategories from '@/components/ui-component/Notification/ExcludeCategories';
import LoadingCircle from '@/components/ui-component/LoadingCircle';
import NotificationInfo, { type NotificationLanguageInputInfo } from './NotificationInfo';

const NotificationUpdate = ({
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
            defaultText: text ?? languageInputs[langInputIndex]?.info.defaultText,
            defaultEmailText: email ?? languageInputs[langInputIndex]?.info.defaultEmailText,
            defaultSubject: subject ?? languageInputs[langInputIndex]?.info.defaultSubject,
            defaultLink: link ?? languageInputs[langInputIndex]?.info.defaultLink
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
          <div className="w-full bg-white px-5 py-10 shadow shadow-gray-400">
            <div className="flex w-full">
              <LanguageTabs
                languageData={languageData}
                languageIds={languageIds}
                languageId={languageId}
                languageOptions={languageOptions}
                value={value}
                setValue={setValue}
                removeLanguage={removeLanguage}
                setLanguageIds={setLanguageIds}
              />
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

export default withSnackbar(withLanguage(withPermission(NotificationUpdate)));
