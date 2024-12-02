import { useTranslations } from 'next-intl';
import { type Language } from '@prisma/client';
import InputText from '@/components/ui-component/InputText';
import TextAreaWithTitle from '@/components/ui-component/TextAreaWithTitle';

export type LanguageInputInfo = {
  languageId: string;
  info: {
    name: string | undefined;
    description: string | undefined;
  };
};

const PageDirectoryInfo = ({
  language,
  languageInfo,
  manageValues
}: {
  language: Language;
  languageInfo?: LanguageInputInfo;
  manageValues: ({ langId, name, description }: { langId: string; name?: string; description?: string }) => void;
}) => {
  const t = useTranslations('AdminCms.page_directoryAndCollection');
  return (
    <div className="cursor-pointer rounded-lg bg-slate-100 px-3 py-1">
      <InputText
        title={t('menu-item-title')}
        required={true}
        id={`create-directory-title-${language.id}`}
        onChange={(val: string) => {
          manageValues({ langId: language.id, name: val });
        }}
        value={languageInfo?.info.name}
        className="cursor-pointer rounded-md bg-inherit px-4 py-2 focus:outline-none"
        type="search"
      />
      <TextAreaWithTitle
        title={t('menu-item-body')}
        required={true}
        id={`create-directory-title-${language.id}`}
        onChange={(val: string) => {
          manageValues({ langId: language.id, description: val });
        }}
        value={languageInfo?.info.description}
        className="rounder-md border-1 min-h-20 cursor-pointer bg-inherit px-4 py-2 focus:outline-none"
        style={{ minHeight: '90px' }}
        subtitle={t('charactersMax')}
      />
    </div>
  );
};

export default PageDirectoryInfo;
