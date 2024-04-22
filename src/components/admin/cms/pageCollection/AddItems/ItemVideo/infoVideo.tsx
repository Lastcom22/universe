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
  };
};

const AddItemVideoInfo = ({
  language,
  languageInfo,
  manageValues
}: {
  language: Language;
  languageInfo?: IdeaLanguageInputInfo;
  manageValues: ({ langId, name, description, link }: { langId: string; name?: string; description?: string; link?: string }) => void;
}) => {
  const t = useTranslations('AdminCms.page_directoryAndCollection');

  return (
    <div className="cursor-pointer rounded-lg bg-slate-100 px-3 py-1">
      <InputText
        title={t('menu-item-title')}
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
        title={t('menu-item-body')}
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
        title={'URL del Video'}
        required={true}
        id={`create-bag-title-${language.id}`}
        onChange={(val: string) => {
          manageValues({ langId: language.id, link: val });
        }}
        value={languageInfo?.info.link}
        className="cursor-pointer rounded-md bg-inherit px-4 py-2 focus:outline-none"
        type="search"
      />
      <p className="label-text-xs text-right text-primary">
        {'La URL puede ser una dirección absoluta ( https://example.com/to/path ) o relativa ( /to/path ).'}
      </p>
    </div>
  );
};

export default AddItemVideoInfo;
