import withSnackbar, { type WithSnackbarProps } from '@/hoc/withSnackbar';
import withPermission, { type WithPermissionProps } from '@/hof/withPermission';
import { api } from '@/utils/api';
import { useEffect, useState, useMemo, type SyntheticEvent } from 'react';
import NotAuthorized from '../ui-component/NotAuthorized';
import { useTranslations } from 'next-intl';
import { useRouter } from 'next/router';
import InputText from '../ui-component/InputText';
import NotificationInfo, { type NotificationLanguageInputInfo } from './NotificationInfo';
import Button from '@/components/ui-component/Button';
import { Checkbox } from '@mui/material';
import LoadingCircle from '../ui-component/LoadingCircle';
import { type NotificationCode } from '@prisma/client';
import AutocompleteWithTitle, { type AutocompleteInput } from '../ui-component/AutocompleteWithTitle';
import { type AutocompleteRenderInputParams, TextField } from '@mui/material';
import SelectWithTitle, { type SelectInput } from '../ui-component/SelectWithTitle';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faMinus, faPlus } from '@fortawesome/free-solid-svg-icons';
import { type IconProp } from '@fortawesome/fontawesome-svg-core';

const UpdateNotification = ({ toggleToast, checkPermission }: WithSnackbarProps & WithPermissionProps) => {
  const t = useTranslations('Notification');
  const router = useRouter();
  const id = router.query.id as string;

  const { data: notification, isLoading } = api.notification.getById.useQuery({ id: id });
  const { data: languageData } = api.language.getAll.useQuery();
  const { data: usersData } = api.users.getAll.useQuery();
  const updateNotificationMutation = api.notification.update.useMutation();

  const [userQuery, setUserQuery] = useState<string>();
  const [autoCompleteUserValue, setAutoCompleteUserValue] = useState<AutocompleteInput[]>([]);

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
  const [selectNewLanguage, setSelectNewLanguage] = useState<boolean>(false);

  const [active, setActive] = useState<boolean>(notification?.active ?? false);
  const [name, setName] = useState<string>(notification?.name ?? '');
  const [query, setQuery] = useState<string>(JSON.stringify(notification?.userQuery));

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
    setQuery(JSON.stringify(notification?.userQuery));
    setActive(notification?.active ?? false);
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
    const langInput = languageInputs.find((lang) => lang.languageId === langId);

    if (!langInput) {
      const input = [
        ...languageInputs,
        { languageId: langId, info: { defaultText: text, defaultEmailText: email, defaultSubject: subject, defaultLink: link } }
      ];
      setLanguageInputs(input);
    } else {
      const newLangInput = {
        languageId: langInput.languageId,
        info: {
          defaultText: text || langInput.info.defaultText,
          defaultEmailText: email || langInput.info.defaultEmailText,
          defaultSubject: subject || langInput.info.defaultSubject,
          defaultLink: link || langInput.info.defaultLink
        }
      };
      const inputClean = languageInputs.filter((lang) => lang.languageId !== langId);
      const input = [...inputClean, newLangInput];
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
        code: notification?.code ?? ('' as NotificationCode),
        name: name,
        userQuery: query,
        languagesInfo: languageInputs,
        active: active,
        id: id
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

  const queryOptions: SelectInput[] = useMemo(() => {
    return [
      { text: t('related_with_idea'), value: 'related_with_idea' },
      { text: t('related_with_contest'), value: 'related_with_contest' },
      { text: t('related_with_room'), value: 'related_with_room' },
      { text: t('select_users'), value: 'select_users' },
      { text: t('all_users'), value: 'all_users' },
      { text: t('is_expert'), value: 'is_expert' }
    ];
  }, [t]);

  const optionsUsers = useMemo(() => {
    return (
      usersData?.[0].map((option) => {
        return { id: option.id, label: option.email ?? '' };
      }) ?? []
    );
  }, [usersData]);

  const removeLanguage = (id: string) => {
    setLanguageIds((prev) => prev.filter((x) => x !== id));
  };

  const isAllowed = checkPermission('update_notification');

  if (isLoading) {
    return <></>;
  }

  return (
    <>
      {!isAllowed && <NotAuthorized />}
      {isAllowed && (
        <div className="flex justify-center">
          <div className="w-full sm:w-4/6 bg-white px-5 pb-10 pt-10 shadow shadow-gray-400">
            <div className="pb-10">
              <h2>
                {notification?.code}
                <Checkbox checked={active} onClick={() => setActive((prev) => !prev)} title={t('active')} />
              </h2>
            </div>
            <div className="flex w-full pb-10">
              <button
                onClick={() => setSelectNewLanguage((prev) => !prev)}
                className="focus:shadow-outline mr-2 inline-flex h-8 w-8 items-center justify-center rounded-lg bg-secondary text-white transition-colors duration-150 hover:bg-orange-600"
              >
                <FontAwesomeIcon
                  icon={selectNewLanguage ? faMinus as IconProp : faPlus as IconProp}
                  size="xs"
                  onClick={() => setSelectNewLanguage((prev) => !prev)}
                />
              </button>
            </div>

            {languageData
              ?.filter((x) => languageIds.includes(x.id))
              .map((lang) => {
                return (
                  <div key={`${lang.id}`}>
                    <NotificationInfo
                      language={lang}
                      manageValues={manageLanguageInputs}
                      removeLanguage={removeLanguage}
                      info={languageInputs.find((x) => x.languageId === lang.id)}
                    />
                  </div>
                );
              })}

            {selectNewLanguage && (
              <SelectWithTitle
                title={t('newLanguage.title')}
                label={t('newLanguage.description')}
                required={false}
                onChange={(val) => {
                  setLanguageIds((prev) => [...prev, val]);
                  setSelectNewLanguage(false);
                }}
                className="rounded-md border-2 px-4 focus:outline-none "
                id="language-select"
                options={languageOptions}
                containerClassName="border-b"
              />
            )}
            <InputText
              title={t('name.title')}
              required={true}
              id="create-notification-name"
              value={name}
              onChange={(val: string) => setName(val)}
              className="cursor-pointer rounded-md border-2 bg-inherit px-4 py-2 focus:outline-none"
              type="search"
              placeholder={t('name.description')}
            />
            <SelectWithTitle
              title={t('query.title')}
              label={t('query.description')}
              required={true}
              onChange={(val: string) => setUserQuery(val)}
              className="rounded-md border-2 px-4 focus:outline-none "
              id="create-notification-query"
              options={queryOptions}
              containerClassName="border-b"
            />
            {userQuery === 'select_users' && (
              <AutocompleteWithTitle
                title={t('users.title')}
                id="users-of-notifications"
                value={autoCompleteUserValue}
                onChange={(event: SyntheticEvent, value: (string | AutocompleteInput) | (string | AutocompleteInput)[] | null) => {
                  setAutoCompleteUserValue(value as AutocompleteInput[]);
                }}
                multiple={true}
                options={optionsUsers}
                renderInput={(params: AutocompleteRenderInputParams) => <TextField {...params} label={t('users.description')} />}
                containerClassName=""
                subtitle={t('users.subtitle')}
              />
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

export default withSnackbar(withPermission(UpdateNotification));
