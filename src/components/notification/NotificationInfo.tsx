import { Collapse } from '@mui/material';
import { useState } from 'react';
import TitleRequired from '../ui-component/TitleRequired';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faTrash } from '@fortawesome/free-solid-svg-icons';
import InputText from '../ui-component/InputText';
import SimpleTextInput from '../ui-component/SimpleTextInput';
import { useTranslations } from 'next-intl';
import { type Language } from '@prisma/client';
import { type IconProp } from '@fortawesome/fontawesome-svg-core';

export type NotificationLanguageInputInfo = {
  languageId: string;
  info: {
    defaultText: string | undefined;
    defaultEmailText: string | undefined;
    defaultSubject: string | undefined;
    defaultLink: string | undefined;
  };
};

const NotificationInfo = ({
  language,
  info,
  manageValues,
  removeLanguage
}: {
  language: Language;
  info?: NotificationLanguageInputInfo;
  manageValues: ({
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
  }) => void;
  removeLanguage: (id: string) => void;
}) => {
  const t = useTranslations('Notification');
  const [open, setOpen] = useState(false);

  return (
    <>
      <div
        className="flex-2 flex cursor-pointer items-center justify-between"
        onClick={() => {
          setOpen(!open);
        }}
      >
        <TitleRequired id={`language-${language.id}`} title={language.name} required={false} />
        <button
          onClick={() => removeLanguage(language.id)}
          className="focus:shadow-outline mr-2 inline-flex h-8 w-8 items-center justify-center rounded-lg border-2 border-secondary bg-white transition-colors duration-150"
        >
          <FontAwesomeIcon icon={faTrash as IconProp} size="xs" />
        </button>
      </div>

      <Collapse in={open} timeout="auto" className="my-4 cursor-pointer rounded-lg bg-gray-100 py-1 px-4">
        <InputText
          title={t('subject.title')}
          required={true}
          id={`create-notification-subject-${language.id}`}
          onChange={(val: string) => {
            manageValues({ langId: language.id, subject: val });
          }}
          className="cursor-pointer rounded-md border-2 bg-inherit px-4 py-2 focus:outline-none"
          type="search"
          placeholder={t('subject.description')}
          value={info?.info.defaultSubject}
        />
        <InputText
          title={t('link.title')}
          required={true}
          id={`create-notification-link-${language.id}`}
          onChange={(val: string) => {
            manageValues({ langId: language.id, link: val });
          }}
          className="cursor-pointer rounded-md border-2 bg-inherit px-4 py-2 focus:outline-none"
          type="search"
          placeholder={t('link.description')}
          value={info?.info.defaultLink}
        />
        <SimpleTextInput
          title={t('text.title')}
          required={true}
          theme="snow"
          changeText={(val: string) => {
            manageValues({ langId: language.id, text: val });
          }}
          id={`create-notification-text-${language.id}`}
          placeholder={t('text.description')}
          selectorContainer={t('text.description')}
          textValue={info?.info.defaultText}
        />
        <SimpleTextInput
          title={t('email.title')}
          required={true}
          theme="snow"
          changeText={(val: string) => {
            manageValues({ langId: language.id, email: val });
          }}
          id={`create-notification-email-${language.id}`}
          placeholder={t('email.description')}
          selectorContainer={t('email.description')}
          textValue={info?.info.defaultEmailText}
        />
      </Collapse>
    </>
  );
};

export default NotificationInfo;
