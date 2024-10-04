import { useTranslations } from 'next-intl';
import { type Language } from '@prisma/client';
import 'react-quill/dist/quill.snow.css';
import InputText from '@/components/ui-component/InputText';
import SimpleTextInput from '@/components/ui-component/SimpleTextInput';

export type IdeaLanguageInputInfo = {
  languageId: string;
  info: {
    name: string | undefined;
    description: string | undefined;
    link: string | undefined;
    titleLink?: string | undefined;
  };
};

const AddItemInfo = ({
  language,
  languageInfo,
  manageValues
}: {
  language: Language;
  languageInfo?: IdeaLanguageInputInfo;
  manageValues: ({
    langId,
    name,
    description,
    link,
    titleLink
  }: {
    langId: string;
    name?: string;
    description?: string;
    link?: string;
    titleLink?: string;
  }) => void;
}) => {
  const t = useTranslations('AdminConfig.cardWidget');

  return (
    <div className="cursor-pointer rounded-lg bg-slate-100 px-3 py-1">
      <InputText
        title={t('title')}
        required={true}
        id={`create-bag-title-${language.id}`}
        onChange={(val: string) => {
          manageValues({ langId: language.id, name: val });
        }}
        value={languageInfo?.info.name}
        className="cursor-pointer rounded-md bg-inherit px-4 py-2 focus:outline-none"
        type="search"
      />

      <SimpleTextInput
        title={t('body')}
        changeText={(val: string) => {
          manageValues({ langId: language.id, description: val });
        }}
        className="cursor-pointer rounded-md bg-inherit "
        theme="snow"
        required
        removeHeight
        textValue={languageInfo?.info.description}
        placeholder="..."
        subtitle={t('charactersMax')}
        id="pagecollection"
      />

      <InputText
        title={t('Url')}
        required={true}
        id={`create-bag-title-${language.id}`}
        onChange={(val: string) => {
          manageValues({ langId: language.id, link: val });
        }}
        value={languageInfo?.info.link}
        className="cursor-pointer rounded-md bg-inherit px-4 py-2 focus:outline-none"
        type="search"
      />
      <InputText
        title={t('textUrl')}
        required={true}
        id={`create-bag-title-${language.id}`}
        onChange={(val: string) => {
          manageValues({ langId: language.id, titleLink: val });
        }}
        value={languageInfo?.info.titleLink}
        className="cursor-pointer rounded-md bg-inherit px-4 py-2 focus:outline-none"
        type="search"
      />
    </div>
  );
};

export default AddItemInfo;
