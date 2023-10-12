/* eslint-disable @typescript-eslint/no-non-null-assertion */
import withSnackbar, { type WithSnackbarProps } from '@/hoc/withSnackbar';
import withPermission, { type WithPermissionProps } from '@/hof/withPermission';
import { api } from '@/utils/api';
import { type SyntheticEvent, useMemo, useRef, useState, useEffect } from 'react';
import NotAuthorized from '../ui-component/NotAuthorized';
import { useTranslations } from 'next-intl';
import { useRouter } from 'next/router';
import InputText from '../ui-component/InputText';
import { NotificationCode } from '@prisma/client';
import SelectWithTitle, { type SelectInput } from '../ui-component/SelectWithTitle';
import NotificationInfo, { type NotificationLanguageInputInfo } from './NotificationInfo';
import Button from '@/components/ui-component/Button';
import LoadingCircle from '../ui-component/LoadingCircle';
import AutocompleteWithTitle, { type AutocompleteInput } from '../ui-component/AutocompleteWithTitle';
import withLanguage, { type WithLanguageProps } from '@/hof/withLanguage';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faMinus, faPlus } from '@fortawesome/free-solid-svg-icons';
import { type AutocompleteRenderInputParams, TextField, Checkbox, FormControlLabel } from '@mui/material';
import { type IconProp } from '@fortawesome/fontawesome-svg-core';

const CreateNotification = ({
  toggleToast,
  checkPermission,
  getLanguageId
}: WithSnackbarProps & WithPermissionProps & WithLanguageProps) => {
  const t = useTranslations('Notification');
  const router = useRouter();

  const languageId = getLanguageId();

  const [loading, setLoading] = useState(false);
  const [notificationCode, setNotificationCode] = useState<NotificationCode>();
  const [userQuery, setUserQuery] = useState<string>();
  const [languageInputs, setLanguageInputs] = useState<NotificationLanguageInputInfo[]>([]);
  const [autoCompleteUserValue, setAutoCompleteUserValue] = useState<AutocompleteInput[]>([]);
  const [languageIds, setLanguageIds] = useState<string[]>([languageId]);
  const [selectNewLanguage, setSelectNewLanguage] = useState<boolean>(false);
  const [oneTimeNotification, setOneTimeNotification] = useState<boolean>(false);

  useEffect(() => {
    setLanguageIds((prev) => [...prev, languageId]);
  }, [languageId]);

  const nameRef = useRef<HTMLInputElement>(null);
  const sendDate = useRef<HTMLInputElement>(null);

  const { data: languageData } = api.language.getAll.useQuery();
  const { data: usersData } = api.users.getAll.useQuery();

  const createNotificationMutation = api.notification.create.useMutation();

  const optionsUsers = useMemo(() => {
    return (
      usersData?.[0].map((option) => {
        return { id: option.id, label: option.email ?? '' };
      }) ?? []
    );
  }, [usersData]);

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

  const languageOptions = useMemo(() => {
    return (
      languageData?.reduce((acc, elem) => {
        return [...acc, ...(languageIds.includes(elem.id) ? [] : [{ value: elem.id, text: elem.name }])];
      }, [] as SelectInput[]) ?? []
    );
  }, [languageData, languageIds]);

  const notificationCodeOptions = useMemo(() => {
    return [
      { value: NotificationCode.AcceptedContributionOnIdea, text: NotificationCode.AcceptedContributionOnIdea },
      { value: NotificationCode.AddedAsAuthorOnIdea, text: NotificationCode.AddedAsAuthorOnIdea },
      { value: NotificationCode.CreateCommentOnIdeaForSubscriber, text: NotificationCode.CreateCommentOnIdeaForSubscriber },
      { value: NotificationCode.CreateFollower, text: NotificationCode.CreateFollower },
      { value: NotificationCode.CreateIdeaByFollowed, text: NotificationCode.CreateIdeaByFollowed },
      { value: NotificationCode.CreateIdeaInRoom, text: NotificationCode.CreateIdeaInRoom },
      { value: NotificationCode.DeleteAbuseReportOnComment, text: NotificationCode.DeleteAbuseReportOnComment },
      { value: NotificationCode.DeleteAbuseReportOnIdea, text: NotificationCode.DeleteAbuseReportOnIdea },
      { value: NotificationCode.DeleteAbuseReportOnUser, text: NotificationCode.DeleteAbuseReportOnUser },
      { value: NotificationCode.IAbandonedRoom, text: NotificationCode.IAbandonedRoom },
      { value: NotificationCode.ReceiveCommentOnIdea, text: NotificationCode.ReceiveCommentOnIdea },
      { value: NotificationCode.ReceiveContributionOnIdea, text: NotificationCode.ReceiveContributionOnIdea },
      { value: NotificationCode.ReceiveVoteOnIdea, text: NotificationCode.ReceiveVoteOnIdea },
      { value: NotificationCode.RoomAccessRequestAdded, text: NotificationCode.RoomAccessRequestAdded },
      { value: NotificationCode.RoomAccessRequestRejected, text: NotificationCode.RoomAccessRequestRejected },
      { value: NotificationCode.RoomMembershipForYouAdded, text: NotificationCode.RoomMembershipForYouAdded },
      { value: NotificationCode.UpdateIdeaByFollowed, text: NotificationCode.UpdateIdeaByFollowed },
      { value: NotificationCode.UpdateIdeaForSubscriber, text: NotificationCode.UpdateIdeaForSubscriber },
      { value: NotificationCode.CreateIdea, text: NotificationCode.CreateIdea },
      { value: NotificationCode.ContestInit, text: NotificationCode.ContestInit },
      { value: NotificationCode.IdeaDuplicate, text: NotificationCode.IdeaDuplicate },
      { value: NotificationCode.HalfOfTheParticipationPhaseContest, text: NotificationCode.HalfOfTheParticipationPhaseContest },
      { value: NotificationCode.InitVotingContest, text: NotificationCode.InitVotingContest },
      { value: NotificationCode.AdvanceNoticeAtTheEndOfTheContest, text: NotificationCode.AdvanceNoticeAtTheEndOfTheContest },
      { value: NotificationCode.InitDeliberationInContest, text: NotificationCode.InitDeliberationInContest },
      { value: NotificationCode.NoticePriorToStartContest, text: NotificationCode.NoticePriorToStartContest },
      { value: NotificationCode.DateEndContest, text: NotificationCode.DateEndContest },
      { value: NotificationCode.ChangeLifeCycleInIdea, text: NotificationCode.ChangeLifeCycleInIdea },
      { value: NotificationCode.AddedYouToARoom, text: NotificationCode.AddedYouToARoom },
      { value: NotificationCode.ExpelledYouFromARoom, text: NotificationCode.ExpelledYouFromARoom },
    ];
  }, []);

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

  const createNotification = () => {
    createNotificationMutation.reset();
    setLoading(true);
    createNotificationMutation
      .mutateAsync({
        code: notificationCode!,
        name: nameRef.current?.value ?? '',
        userQuery: userQuery ?? '',
        languagesInfo: languageInputs,
        users: autoCompleteUserValue.map((x) => x.id),
        oneTimeNotification: oneTimeNotification,
        sendDate: sendDate.current?.value ? new Date(sendDate.current?.value) : undefined
      })
      .then((not) => {
        router.push(`/admin/config/notifications/${not?.id ?? ''}/view`).catch((err) => console.log(err));
      })
      .catch((err) => {
        toggleToast(t('create_notification_error'));
        console.log(err);
      })
      .finally(() => setLoading(false));
  };

  const removeLanguage = (id: string) => {
    setLanguageIds((prev) => prev.filter((x) => x !== id));
  };

  const isAllowed = checkPermission('create_notification');

  return (
    <>
      {!isAllowed && <NotAuthorized />}
      {isAllowed && (
        <>
          <div className="w-4/6 bg-white px-5 py-10 shadow shadow-gray-400">
            <div className="flex w-full pb-10">
              <button
                onClick={() => setSelectNewLanguage((prev) => !prev)}
                className="focus:shadow-outline mr-2 inline-flex h-8 w-8 items-center justify-center rounded-lg bg-secondary text-white transition-colors duration-150 hover:bg-orange-600"
              >
                <FontAwesomeIcon icon={selectNewLanguage ? faMinus as IconProp : faPlus as IconProp} size="xs" />
              </button>
            </div>
            {languageData
              ?.filter((x) => languageIds.includes(x.id))
              .map((lang) => {
                return (
                  <div key={`${lang.id}`}>
                    <NotificationInfo language={lang} manageValues={manageLanguageInputs} removeLanguage={removeLanguage} />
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
              ref={nameRef}
              className="cursor-pointer rounded-md border-2 bg-inherit px-4 py-2 focus:outline-none"
              type="search"
              placeholder={t('name.description')}
            />
            <SelectWithTitle
              title={t('code.title')}
              label={t('code.description')}
              required={true}
              onChange={(val) => setNotificationCode(val as NotificationCode)}
              className="rounded-md border-2 px-4 focus:outline-none "
              id="language-select"
              options={notificationCodeOptions}
              containerClassName="border-b"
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
            <FormControlLabel
              control={
                <Checkbox
                  checked={oneTimeNotification}
                  onClick={() => setOneTimeNotification((prev) => !prev)}
                  title={t('use_only_once')}
                />
              }
              label={t('use_only_once')}
            />

            {oneTimeNotification && (
              <InputText
                title={t('sendDate.title')}
                required={false}
                id="create-notification-sendDate"
                ref={sendDate}
                className="rounded-md border-2 px-4 py-2 focus:outline-none"
                type="datetime-local"
                subtitle={t('sendDate.subtitle')}
              />
            )}
            <div className="flex w-full flex-1 flex-row justify-end">
              <Button
                classButton="w-56 text-white"
                label={t('save')}
                onClick={() => {
                  createNotification();
                }}
              />
            </div>
          </div>
        </>
      )}
      {loading && <LoadingCircle />}
    </>
  );
};

export default withSnackbar(withPermission(withLanguage(CreateNotification)));
