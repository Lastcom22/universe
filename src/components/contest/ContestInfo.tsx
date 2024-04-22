import { useTranslations } from 'next-intl';
import InputText from '@/components/ui-component/InputText';
import 'react-quill/dist/quill.snow.css';
import SimpleTextInput from '@/components/ui-component/SimpleTextInput';
import { Collapse } from '@mui/material';
import { type Language } from '@prisma/client';
import TitleRequired from '../ui-component/TitleRequired';
import { type EdgeConfig } from '@/types/edge_config';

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
  setting,
  manageValues
}: {
  language: Language;
  setting: EdgeConfig;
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

  return (
    <>
      <TitleRequired id={`language-${language.id}`} title={language.name} required={false} />
      <Collapse in={true} timeout="auto" className="my-4 cursor-pointer rounded-lg bg-gray-100 px-4 py-1">
        <InputText
          title={t('title.title')}
          required={true}
          id={`create-contest-title-${language.id}`}
          className="rounded-md border-2 bg-inherit px-4 py-2 focus:outline-none"
          onChange={(val: string) => manageValues({ langId: language.id, title: val })}
          type="search"
          value={info?.info.title}
        />
         {
          setting.contest.contest_description === 'true' && (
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
          )
         }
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
