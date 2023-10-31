
import { useTranslations } from 'next-intl';
import { type Language } from '@prisma/client';
import InputText from '@/components/ui-component/InputText';

export type IdeaLanguageInputInfo = {
  languageId: string;
  info: {
    title: string | undefined;
  };
};

const GroupBagsInfo = ({
  language,
  languageInfo,
  manageValues,
}: {
  language: Language;
  languageInfo?: IdeaLanguageInputInfo;
  manageValues: ({ langId, title }: { langId: string; title?: string; }) => void;
}) => {
  const t = useTranslations('AdminConfig.groupOfBags.create');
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
    </div>
  );
};

export default GroupBagsInfo;
