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
  };
};

const AddItemArchiveRepoitoryInfo = ({
  language,
  languageInfo,
  manageValues
}: {
  language: Language;
  languageInfo?: IdeaLanguageInputInfo;
  manageValues: ({ langId, name, description }: { langId: string; name?: string; description?: string }) => void;
}) => {
  const t = useTranslations('AdminCms.page_directoryAndCollection');

  return (
    <div className="rounded-lg bg-slate-100 px-4 py-1">
      <InputText
        title={t('menu-item-title')}
        required={true}
        id={`create-bag-title-${language.id}`}
        onChange={(val: string) => {
          manageValues({ langId: language.id, name: val });
        }}
        value={languageInfo?.info.name}
        className="rounded-lg bg-slate-100 px-3 py-1"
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
    </div>
  );
};

export default AddItemArchiveRepoitoryInfo;
