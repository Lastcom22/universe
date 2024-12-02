import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { type Language } from '@prisma/client';
import { Collapse, TextareaAutosize, ToggleButton, ToggleButtonGroup } from '@mui/material';
import CodeIcon from '@mui/icons-material/Code';

import { ParceHtmlDOMPurify } from '@/utils/sanitizedHtml';
import TitleRequired from '@/components/ui-component/TitleRequired';
import InputText from '@/components/ui-component/InputText';
import SimpleTextInput from '@/components/ui-component/SimpleTextInput';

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
  manageValues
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
}) => {
  const t = useTranslations('Notification');
  const [viewing, setViewing] = useState<string | null>('code');

  const handleViewing = (event: React.MouseEvent<HTMLElement>, newViewing: string | null) => {
    setViewing(newViewing);
  };

  return (
    <>
      <TitleRequired id={`language-${language.id}`} title={language.name} required={false} />
      <Collapse in={true} timeout="auto" className="cursor-pointer rounded-lg bg-slate-100 px-3 py-1">
        <InputText
          title={t('subject.title')}
          required={true}
          id={`create-notification-subject-${language.id}`}
          onChange={(val: string) => {
            manageValues({ langId: language.id, subject: val });
          }}
          className="cursor-pointer rounded-md bg-inherit px-4 py-2 focus:outline-none"
          type="text"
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
          className="cursor-pointer rounded-md bg-inherit px-4 py-2 focus:outline-none"
          type="text"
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
        <ToggleButtonGroup value={viewing} exclusive onChange={handleViewing} aria-label="text alignment">
          <ToggleButton value="code" aria-label="view code" className={`${viewing === 'code' ? 'bg-slate-500' : ''}`}>
            <CodeIcon />
          </ToggleButton>
        </ToggleButtonGroup>

        {viewing === 'code' && (
          <>
            <TitleRequired title={t('email.title')} required={true} />
            <TextareaAutosize
              style={{ fontSize: '14px' }}
              value={info?.info.defaultEmailText}
              className={`my-2 block w-full rounded-md border border-[#ccc] p-1 px-4 py-6 text-[#555] focus:outline-none disabled:cursor-not-allowed disabled:bg-[#eee]`}
              onChange={(ev) => {
                manageValues({ langId: language.id, email: ev.target.value });
              }}
            />
            <p className="label-text-xs text-right text-primary">{t('email.description')}</p>
          </>
        )}
        {viewing !== 'code' && <div className="quill-content">{ParceHtmlDOMPurify(info?.info.defaultEmailText ?? '')}</div>}
      </Collapse>
    </>
  );
};

export default NotificationInfo;
