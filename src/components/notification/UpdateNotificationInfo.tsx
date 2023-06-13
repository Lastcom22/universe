import { Collapse } from '@mui/material';
import { useState } from 'react';
import TitleRequired from '../ui-component/TitleRequired';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faTrash } from '@fortawesome/free-solid-svg-icons';
import InputText from '../ui-component/InputText';
import SimpleTextInput from '../ui-component/SimpleTextInput';
import { useTranslations } from 'next-intl';
import { type Language } from '@prisma/client';
import { type NotificationLanguageInputInfo } from './NotificationUtils';

const CreateNotificationInfo = ({
  language,
  manageValues,
  languageInfo,
  removeLanguage
}: {
  language: Language;
  manageValues: ({ langId, text, email, subject, link }: { langId: string; text?: string; email?: string; subject?: string; link?: string; }) => void;
  languageInfo: NotificationLanguageInputInfo | undefined;
  removeLanguage: (id: string) => void
}) => {
  const t = useTranslations('Notification');
  const [open, setOpen] = useState(false);

  return (
    <>
      <div
        className="flex-2 mr-4 flex cursor-pointer items-center justify-between"
        onClick={() => {
          setOpen(!open);
        }}
      >
        <TitleRequired id={`language-${language.id}`} title={language.name} required={false} />

        <FontAwesomeIcon icon={faTrash} size="xs" className="mb-1 pl-10" onClick={() => removeLanguage(language.id)}/>
      </div>

      <Collapse in={open} timeout="auto" className="my-4 cursor-pointer rounded-lg bg-gray-100 py-1 px-4">
        <InputText
          title={t('subject.title')}
          required={true}
          id={`create-notification-subject-${language.id}`}
          onChange={(val: string) => {
            manageValues({langId: language.id, subject: val});
          }}
          className="cursor-pointer rounded-md border-2 bg-inherit px-4 py-2 focus:outline-none"
          type="search"
          value={languageInfo?.info.defaultSubject}
          placeholder={t('subject.description')}
        />
        <InputText
          title={t('link.title')}
          required={true}
          id={`create-notification-link-${language.id}`}
          onChange={(val: string) => {
            manageValues({langId: language.id, link: val});
          }}
          className="cursor-pointer rounded-md border-2 bg-inherit px-4 py-2 focus:outline-none"
          type="search"
          value={languageInfo?.info.defaultLink}
          placeholder={t('link.description')}
        />
        <SimpleTextInput
          title={t('text.title')}
          required={true}
          theme="snow"
          changeText={(val: string) => {
            manageValues({langId: language.id, text: val});
          }}
          id={`create-notification-text-${language.id}`}
          placeholder={t('text.description')}
          textValue={languageInfo?.info.defaultText}
          selectorContainer={t('text.description')}
        />
        <SimpleTextInput
          title={t('email.title')}
          required={true}
          theme="snow"
          changeText={(val: string) => {
            manageValues({langId: language.id, email: val});
          }}
          id={`create-notification-email-${language.id}`}
          placeholder={t('email.description')}
          textValue={languageInfo?.info.defaultEmailText}
          selectorContainer={t('email.description')}
        />
      </Collapse>
    </>
  );
};

export default CreateNotificationInfo;
