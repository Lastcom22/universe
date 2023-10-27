import { Collapse } from '@mui/material';
import InputText from '../ui-component/InputText';
import SimpleTextInput from '../ui-component/SimpleTextInput';
import { useTranslations } from 'next-intl';
import { type Language } from '@prisma/client';

export type IdeaLanguageInputInfo = {
  languageId: string;
  info: {
    title: string | undefined;
    description: string | undefined;
  };
};

const IdeaInfo = ({
  language,
  languageInfo,
  manageValues,
}: {
  language: Language;
  languageInfo?: IdeaLanguageInputInfo;
  manageValues: ({ langId, title, description }: { langId: string; title?: string; description?: string }) => void;
  removeLanguage: (id: string) => void;
}) => {
  const t = useTranslations('IdeaInfo');

  return (
    <>
      <Collapse in={true} timeout="auto" className="my-4 cursor-pointer rounded-lg bg-gray-100 py-1 px-4">
        <InputText
          title={t('title.title')}
          required={true}
          id={`create-idea-title-${language.id}`}
          onChange={(val: string) => {
            manageValues({ langId: language.id, title: val });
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

export default IdeaInfo;
