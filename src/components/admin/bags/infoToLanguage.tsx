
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

const BagInfo = ({
  language,
  languageInfo,
  manageValues,
}: {
  language: Language;
  languageInfo?: IdeaLanguageInputInfo;
  manageValues: ({ langId, name, description }: { langId: string; name?: string; description?: string }) => void;
}) => {
  const t = useTranslations('AdminConfig.Sacks.createSacks');
  return (
    <div className='cursor-pointer rounded-lg bg-slate-100 py-1 px-3'>
      <InputText
        title={t('name')}
        required={true}
        id={`create-bag-title-${language.id}`}
        onChange={(val: string) => {
          manageValues({ langId: language.id, name: val });
        }}
        value={languageInfo?.info.name}
        className="cursor-pointer rounded-md bg-inherit px-4 py-2 focus:outline-none"
        type="search"
        placeholder={t('placeholderName')}
      />
      <TextAreaWithTitle
        title={t('description')}
        required={true}
        id={`create-idea-title-${language.id}`}
        onChange={(val: string) => {
          manageValues({ langId: language.id, description: val });
        }}
        value={languageInfo?.info.description}
        className="cursor-pointer rounded-md bg-inherit px-4 py-2 focus:outline-none"
        placeholder={t('placeholderDesc')}
        style={{ minHeight: '90px' }}
      />
    </div>
  );
};

export default BagInfo;
