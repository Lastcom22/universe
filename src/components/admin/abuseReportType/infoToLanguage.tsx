
import { useTranslations } from 'next-intl';
import { type Language } from '@prisma/client';
import InputText from '@/components/ui-component/InputText';

export type IdeaLanguageInputInfo = {
  languageId: string;
  info: {
    title: string | undefined;
    description: string | undefined;
  };
};

const AbuseInfo = ({
  language,
  languageInfo,
  manageValues,
}: {
  language: Language;
  languageInfo?: IdeaLanguageInputInfo;
  manageValues: ({ langId, title, description }: { langId: string; title?: string; description?: string }) => void;
}) => {
  const t = useTranslations('IdeaInfo');
  return (
    <>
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
    </>
  );
};

export default AbuseInfo;
