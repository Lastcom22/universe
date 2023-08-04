import { useState } from 'react';
import { useTranslations } from 'next-intl';
import InputText from '@/components/ui-component/InputText';
import 'react-quill/dist/quill.snow.css';
import SimpleTextInput from '@/components/ui-component/SimpleTextInput';
import TitleRequired from '../ui-component/TitleRequired';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { Collapse } from '@mui/material';
import { faTrash } from '@fortawesome/free-solid-svg-icons/faTrash';
import { type Language } from '@prisma/client';
import { type IconProp } from '@fortawesome/fontawesome-svg-core';

export type ContestLanguageInputInfo = {
  languageId: string;
  info: {
    title: string | undefined;
    description: string | undefined;
    additionalInformation: string | undefined;
  };
};

const ContestInfo = ({
  language,
  info,
  manageValues,
  removeLanguage
}: {
  language: Language;
  info?: ContestLanguageInputInfo;
  manageValues: ({
    langId,
    title,
    description,
    additionalInformation
  }: {
    langId: string;
    title?: string;
    description?: string;
    additionalInformation?: string;
  }) => void;
  removeLanguage: (id: string) => void;
}) => {
  const t = useTranslations('Contest');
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

        <button
          onClick={() => removeLanguage(language.id)}
          className="focus:shadow-outline mr-2 inline-flex h-8 w-8 items-center justify-center rounded-lg border-2 border-secondary bg-white transition-colors duration-150"
        >
          <FontAwesomeIcon icon={faTrash as IconProp} size="xs" />
        </button>
      </div>

      <Collapse in={open} timeout="auto" className="my-4 cursor-pointer rounded-lg bg-gray-100 py-1 px-4">
        <InputText
          title={t('title.title')}
          required={true}
          id={`create-contest-title-${language.id}`}
          className="rounded-md border-2 bg-inherit px-4 py-2 focus:outline-none"
          onChange={(val: string) => manageValues({ langId: language.id, title: val })}
          type="search"
          value={info?.info.title}
        />
        <SimpleTextInput
          title={t('description.title')}
          required={true}
          theme="snow"
          changeText={(txt) => manageValues({ langId: language.id, description: txt })}
          id={`create-contest-description-${language.id}`}
          placeholder={t('description.description')}
          selectorContainer={t('description.description')}
          textValue={info?.info.description}
        />
        <SimpleTextInput
          title={t('additionalInformation.title')}
          required={false}
          theme="snow"
          changeText={(txt) => manageValues({ langId: language.id, additionalInformation: txt })}
          id={`create-contest-additional-info-${language.id}`}
          placeholder={t('additionalInformation.description')}
          selectorContainer={t('additionalInformation.description')}
          textValue={info?.info.additionalInformation}
        />
      </Collapse>
    </>
  );
};

export default ContestInfo;
