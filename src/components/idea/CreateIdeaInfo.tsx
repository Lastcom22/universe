import { Collapse } from '@mui/material';
import { useState } from 'react';
import TitleRequired from '../ui-component/TitleRequired';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faPlus, faMinus } from '@fortawesome/free-solid-svg-icons';
import InputText from '../ui-component/InputText';
import SimpleTextInput from '../ui-component/SimpleTextInput';
import { useTranslations } from 'next-intl';
import { type Language } from '@prisma/client';
import React from 'react';

const CreateIdeaInfo = ({
  language,
  manageValues
}: {
  language: Language;
  manageValues: ({ langId, title, description }: { langId: string, title?: string, description?: string }) => void;
}) => {
  const t = useTranslations('CreateIdea');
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

        <FontAwesomeIcon icon={open ? faMinus : faPlus} size="xs" className="mb-1 pl-10" />
      </div>

      <Collapse in={open} timeout="auto" className="my-4 cursor-pointer rounded-lg bg-gray-100 py-1 px-4">
        <InputText
          title={t('title.title')}
          required={true}
          id={`create-idea-title-${language.id}`}
          onChange={(val: string) => {
            manageValues({ langId: language.id, title: val });
          }}
          className="cursor-pointer rounded-md border-2 bg-inherit px-4 py-2 focus:outline-none"
          type="search"
          placeholder={t('title.description')}
          subtitle={t('title.subtitle')}
        />
        <SimpleTextInput
          title={t('body.title')}
          required={true}
          theme="snow"
          changeText={(val: string) => {
            manageValues({ langId: language.id, description: val });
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

export default CreateIdeaInfo;
