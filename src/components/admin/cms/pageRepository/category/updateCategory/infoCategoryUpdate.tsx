import { useTranslations } from 'next-intl';
import { type Language } from '@prisma/client';
import 'react-quill/dist/quill.snow.css';
import InputText from '@/components/ui-component/InputText';

export type IdeaLanguageInputInfo = {
  languageId: string;
  info: {
    name: string | undefined;
  };
};

const CategoryInfoUpdate = ({
  language,
  languageInfo,
  manageValues,
}: {
  language: Language;
  languageInfo?: IdeaLanguageInputInfo;
  manageValues: ({ langId, name }: { langId: string; name?: string;}) => void;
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
    </div>
  );
};

export default CategoryInfoUpdate;