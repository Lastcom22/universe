import { Collapse } from '@mui/material';
import { useState } from 'react';
import TitleRequired from '../ui-component/TitleRequired';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faPlus, faMinus } from '@fortawesome/free-solid-svg-icons';
import InputText from '../ui-component/InputText';
import SimpleTextInput from '../ui-component/SimpleTextInput';
import { useTranslations } from 'next-intl';
import { IdeaToLanguage, Language } from '@prisma/client';
import { LanguageInputInfo } from './IdeaUtils';

const UpdateIdeaInfo = ({
  language,
  manageValues,
  languageInfo
}: {
  language: Language;
  manageValues: (langId: string, title?: string, description?: string) => void;
  languageInfo: LanguageInputInfo | undefined
}) => {

  const t = useTranslations('UpdateIdea');
  const [open, setOpen] = useState(false);
  console.log({languageInfo})
  return (
    <>
      <div
        className="flex-2 mr-4 flex cursor-pointer items-center justify-between"
        onClick={() => {
          setOpen(!open);
        }}
      >
        <TitleRequired id={`language-${language.id}`} title={language.name} required={false} />

        <FontAwesomeIcon icon={open ? faMinus : faPlus} size="xs" className="mb-1 pl-10" />
      </div>

      <Collapse in={open} timeout="auto" className="my-4 cursor-pointer rounded-lg bg-gray-100 py-1 px-4">
        <InputText
          title={t('title.title')}
          required={true}
          id={`create-idea-title-${language.id}`}
          onChange={(val: string) => {
            manageValues(language.id, val, undefined);
          }}
          value={languageInfo?.info.title}
          className="cursor-pointer rounded-md border-2 bg-inherit px-4 py-2 focus:outline-none"
          type="search"
          placeholder={t('title.description')}
          subtitle={t('title.subtitle')}
        />
        <SimpleTextInput
          title={t('body.title')}
          required={true}
          theme="snow"
          textValue={languageInfo?.info.description}
          changeText={(val: string) => {
            manageValues(language.id, undefined, val);
          }}
          id={`create-idea-description-${language.id}`}
          placeholder={t('body.description')}
          selectorContainer={t('body.description')}
          subtitle={t('body.subtitle')}
        />
      </Collapse>
    </>
  );
};

export default UpdateIdeaInfo;
