
import { useTranslations } from 'next-intl';
import { type Language } from '@prisma/client';
import InputText from '@/components/ui-component/InputText';
import TextAreaWithTitle from '@/components/ui-component/TextAreaWithTitle';

export type IdeaLanguageInputInfo = {
  languageId: string;
  info: {
    title: string | undefined;
    description: string | undefined;
  };
};

const SacksInfo = ({
  language,
  languageInfo,
  manageValues,
}: {
  language: Language;
  languageInfo?: IdeaLanguageInputInfo;
  manageValues: ({ langId, title, description }: { langId: string; title?: string; description?: string }) => void;
}) => {
  const t = useTranslations('AdminConfig.Sacks.createSacks');
  return (
    <div className='cursor-pointer rounded-lg bg-gray-100 py-1 px-4'>
        <InputText
          title={t('name')}
          required={true}
          id={`create-bag-title-${language.id}`}
          onChange={(val: string) => {
            manageValues({ langId: language.id, title: val });
          }}
          value={languageInfo?.info.title}
          className="cursor-pointer rounded-md border-2 bg-inherit px-4 py-2 focus:outline-none"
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
          className="cursor-pointer border-2 bg-inherit px-4 py-2 min-h-20 focus:outline-none"
          placeholder={t('placeholderDesc')}
          style={{minHeight: '90px'}}
        />
    </div>
  );
};

export default SacksInfo;
