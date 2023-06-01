/* eslint-disable @typescript-eslint/no-non-null-assertion */
import withSnackbar, { type WithSnackbarProps } from '@/hoc/withSnackbar';
import withPermission, { type WithPermissionProps } from '@/hof/withPermission';
import { api } from '@/utils/api';
import { useMemo, useRef, useState } from 'react';
import NotAuthorized from '../ui-component/NotAuthorized';
import { useTranslations } from 'next-intl';
import { useRouter } from 'next/router';
import InputText from '../ui-component/InputText';
import { NotificationCode } from '@prisma/client';
import SelectWithTitle from '../ui-component/SelectWithTitle';
import CreateNotificationInfo from './CreateNotificationInfo';
import Button from '@/components/ui-component/Button';
import { type NotificationLanguageInputInfo } from './NotificationUtils';
import LoadingCircle from '../ui-component/LoadingCircle';

const CreateNotification = ({ toggleToast, checkPermission }: WithSnackbarProps & WithPermissionProps) => {
const t = useTranslations('Notification');
const router = useRouter();

const [loading, setLoading] = useState(false);
const [notificationCode, setNotificationCode] = useState<NotificationCode>();
const { data: languageData } = api.language.getAll.useQuery();
const [languageInputs, setLanguageInputs] = useState<NotificationLanguageInputInfo[]>([]);
const createNotificationMutation = api.notification.create.useMutation();

const nameRef = useRef<HTMLInputElement>(null)
const queryRef = useRef<HTMLInputElement>(null)

const notificationCodeOptions = useMemo(()=>{
    return [
        {value: NotificationCode.AcceptedContributionOnIdea, text: NotificationCode.AcceptedContributionOnIdea},
        {value: NotificationCode.AddedAsAuthorOnIdea, text: NotificationCode.AddedAsAuthorOnIdea},
        {value: NotificationCode.CreateCommentOnIdeaForSubscriber, text: NotificationCode.CreateCommentOnIdeaForSubscriber},
        {value: NotificationCode.CreateFollower, text: NotificationCode.CreateFollower},
        {value: NotificationCode.CreateIdeaByFollowed, text: NotificationCode.CreateIdeaByFollowed},
        {value: NotificationCode.CreateIdeaInRoom, text: NotificationCode.CreateIdeaInRoom},
        {value: NotificationCode.DeleteAbuseReportOnComment, text: NotificationCode.DeleteAbuseReportOnComment},
        {value: NotificationCode.DeleteAbuseReportOnIdea, text: NotificationCode.DeleteAbuseReportOnIdea},
        {value: NotificationCode.DeleteAbuseReportOnUser, text: NotificationCode.DeleteAbuseReportOnUser},
        {value: NotificationCode.IAbandonedRoom, text: NotificationCode.IAbandonedRoom},
        {value: NotificationCode.ReceiveCommentOnIdea, text: NotificationCode.ReceiveCommentOnIdea},
        {value: NotificationCode.ReceiveContributionOnIdea, text: NotificationCode.ReceiveContributionOnIdea},
        {value: NotificationCode.ReceiveVoteOnIdea, text: NotificationCode.ReceiveVoteOnIdea},
        {value: NotificationCode.RoomAccessRequestAdded, text: NotificationCode.RoomAccessRequestAdded},
        {value: NotificationCode.RoomAccessRequestRejected, text: NotificationCode.RoomAccessRequestRejected},
        {value: NotificationCode.RoomMembershipForYouAdded, text: NotificationCode.RoomMembershipForYouAdded},
        {value: NotificationCode.UpdateIdeaByFollowed, text: NotificationCode.UpdateIdeaByFollowed},
        {value: NotificationCode.UpdateIdeaForSubscriber, text: NotificationCode.UpdateIdeaForSubscriber},
        {value: NotificationCode.UpdateIdeaForExperts, text: NotificationCode.UpdateIdeaForExperts}
    ]
}, [])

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
    createNotificationMutation.reset()
    setLoading(true);
    createNotificationMutation.mutateAsync({
        code: notificationCode!,
        name: nameRef.current?.value ?? '',
        userQuery: queryRef.current?.value ?? '',
        languagesInfo: languageInputs
    })
    .then((not) => {
        router.push(`/notifications/${not.id}/view`).catch((err) => console.log(err));
    })
    .catch((err) => {toggleToast(t('create_notification_error'));console.log(err)})
    .finally(() => setLoading(false));
}



  const isAllowed = checkPermission('create_notification');

  return (
    <>
      {!isAllowed && <NotAuthorized />}
      {isAllowed && 
      <>
        <div className="w-4/6 bg-white px-5 pb-10 pt-10 shadow shadow-gray-400">
            {languageData?.map((lang) => {
              return (
                <div key={`${lang.id}`}>
                  <CreateNotificationInfo language={lang} manageValues={manageLanguageInputs} />
                </div>
              );
            })}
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
            <InputText
                title={t('query.title')}
                required={true}
                id="create-notification-query"
                ref={queryRef}
                className="cursor-pointer rounded-md border-2 bg-inherit px-4 py-2 focus:outline-none"
                type="search"
                placeholder={t('query.description')}
                subtitle={t('query.subtitle')}
            />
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
      </>}
      {loading && <LoadingCircle />}
    </>
  );
};

export default withSnackbar(withPermission(CreateNotification));
