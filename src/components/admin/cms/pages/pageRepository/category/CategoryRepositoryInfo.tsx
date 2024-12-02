import { useTranslations } from 'next-intl';
import { type Language } from '@prisma/client';
import 'react-quill/dist/quill.snow.css';
import InputText from '@/components/ui-component/InputText';

export type LanguageInputInfo = {
  languageId: string;
  info: {
    name: string | undefined;
  };
};

const CategoryRepositoryInfo = ({
  language,
  languageInfo,
  manageValues
}: {
  language: Language;
  languageInfo?: LanguageInputInfo;
  manageValues: ({ langId, name }: { langId: string; name?: string }) => void;
}) => {
  const t = useTranslations('AdminCms.page_directoryAndCollection');

  return (
    <div className="cursor-pointer rounded-lg bg-slate-100 px-3 py-1">
      <InputText
        title={t('menu-item-title')}
        required={true}
        id={`create-category-repository-title-${language.id}`}
        onChange={(val: string) => {
          manageValues({ langId: language.id, name: val });
        }}
        value={languageInfo?.info.name}
        className="cursor-pointer rounded-md border-2 bg-inherit px-4 py-2 focus:outline-none"
        type="search"
      />
    </div>
  );
};

export default CategoryRepositoryInfo;
