import withSnackbar, { type WithSnackbarProps } from '@/hoc/withSnackbar';
import withPermission, { type WithPermissionProps } from '@/hof/withPermission';
import { api } from '@/utils/api';
import { useEffect, useState, useMemo, type SyntheticEvent } from 'react';
import NotAuthorized from '../ui-component/NotAuthorized';
import { useTranslations } from 'next-intl';
import { useRouter } from 'next/router';
import InputText from '../ui-component/InputText';
import UpdateNotificationInfo from './UpdateNotificationInfo';
import Button from '@/components/ui-component/Button';
import { type NotificationLanguageInputInfo } from './NotificationUtils';
import { Checkbox } from '@mui/material';
import LoadingCircle from '../ui-component/LoadingCircle';
import { type NotificationCode } from '@prisma/client';
import AutocompleteWithTitle, { type AutocompleteInput } from '../ui-component/AutocompleteWithTitle';
import { type AutocompleteRenderInputParams, TextField } from '@mui/material';
import SelectWithTitle, { type SelectInput } from '../ui-component/SelectWithTitle';

const UpdateNotification = ({ toggleToast, checkPermission }: WithSnackbarProps & WithPermissionProps) => {
  const t = useTranslations('Notification');
  const router = useRouter();
  const id = router.query.id as string;

  const [loading, setLoading] = useState(false);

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
  const [active, setActive] = useState<boolean>(notification?.active ?? false);
  const [name, setName] = useState<string>(notification?.name ?? '');
  const [query, setQuery] = useState<string>(JSON.stringify(notification?.userQuery));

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
    setActive(notification?.active ?? false)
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

  const updateNotification = () => {
    updateNotificationMutation.reset();
    setLoading(true);
    updateNotificationMutation
      .mutateAsync({
        code: (notification?.code ?? '' as NotificationCode),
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

  const isAllowed = checkPermission('update_notification');
  if (isLoading) {
    return <></>;
  }
  return (
    <>
      {!isAllowed && <NotAuthorized />}
      {isAllowed && (
        <div className="w-4/6 bg-white px-5 pb-10 pt-10 shadow shadow-gray-400">
          <div className='pb-10'>
            <h2>{notification?.code}
            <Checkbox
              checked={active}
              onClick={()=>setActive((prev) => !prev)}
              title={t('active')}
            />
            </h2>
            
          </div>
          {languageData?.map((lang) => {
            return (
              <div key={`${lang.id}`}>
                <UpdateNotificationInfo
                  language={lang}
                  manageValues={manageLanguageInputs}
                  languageInfo={languageInputs.find((x) => x.languageId === lang.id)}
                />
              </div>
            );
          })}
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
      )}
      {loading && <LoadingCircle />}

    </>
  );
};

export default withSnackbar(withPermission(UpdateNotification));
