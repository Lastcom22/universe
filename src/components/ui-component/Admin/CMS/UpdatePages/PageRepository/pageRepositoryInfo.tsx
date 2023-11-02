import { useTranslations } from 'next-intl';
import { type Language } from '@prisma/client';
import InputText from '@/components/ui-component/InputText';
import TextAreaWithTitle from '@/components/ui-component/TextAreaWithTitle';

export type IdeaLanguageInputInfo = {
  languageId: string;
  info: {
    name: string | undefined;
    description: string | undefined;
  };
};

const PageRepositoryInfoUpdate = ({
  language,
  languageInfo,
  manageValues,
}: {
  language: Language;
  languageInfo?: IdeaLanguageInputInfo;
  manageValues: ({ langId, name, description }: { langId: string; name?: string; description?: string }) => void;
}) => {
  const t = useTranslations('AdminCms.page_directoryAndCollection');
  return (
    <div className='cursor-pointer rounded-lg bg-gray-100 py-1 px-4'>
        <InputText
          title={t('menu-item-title')}
          required={true}
          id={`create-bag-title-${language.id}`}
          onChange={(val: string) => {
            manageValues({ langId: language.id, name: val });
          }}
          value={languageInfo?.info.name}
          className="cursor-pointer rounded-md border-2 bg-inherit px-4 py-2 focus:outline-none"
          type="search"
        />
         <TextAreaWithTitle
          title={t('menu-item-body')}
          required={true}
          id={`create-idea-title-${language.id}`}
          onChange={(val: string) => {
            manageValues({ langId: language.id, description: val });
          }}
          value={languageInfo?.info.description}
          className="cursor-pointer border-2 bg-inherit px-4 py-2 min-h-20 focus:outline-none"
          style={{minHeight: '90px'}}
          subtitle={t('charactersMax')}
        />
    </div>
  );
};

export default PageRepositoryInfoUpdate;