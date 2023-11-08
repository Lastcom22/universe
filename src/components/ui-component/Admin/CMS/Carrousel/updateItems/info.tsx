import { useTranslations } from 'next-intl';
import { type Language } from '@prisma/client';
import 'react-quill/dist/quill.snow.css';
import InputText from '@/components/ui-component/InputText';
import dynamic from 'next/dynamic';
import TitleRequired from '@/components/ui-component/TitleRequired';

export type IdeaLanguageInputInfo = {
  languageId: string;
  info: {
    name: string | undefined;
    description: string | undefined;
    link: string | undefined;
  };
};
const ReactQuill = dynamic(() => import('react-quill'), { ssr: false });

const UpdateItemsInfo = ({
  type,
  language,
  languageInfo,
  manageValues
}: {
  language: Language;
  type: 'VIDEO' | 'SLIDE';
  languageInfo?: IdeaLanguageInputInfo;
  manageValues: ({ langId, name, description, link }: { langId: string; name?: string; description?: string; link?: string }) => void;
}) => {
  const t = useTranslations('AdminConfig.CreateCarrousel');
  const modules: Record<string, string[][]> = {
    toolbar: [['bold', 'italic', 'underline', 'strike'], ['link', 'clean'], ['code-block']]
  };

  return (
    <div className="rounded-lgpy-1 cursor-pointer px-4">
      <InputText
        title={t('title')}
        required={true}
        id={`create-bag-title-${language.id}`}
        onChange={(val: string) => {
          manageValues({ langId: language.id, name: val });
        }}
        value={languageInfo?.info.name}
        className="cursor-pointer rounded-md border-2 bg-inherit px-4 py-2 focus:outline-none"
        type="search"
      />

      {type === 'SLIDE' ? (
        <>
          <TitleRequired required title={t('body')} />
          <ReactQuill
            modules={modules}
            onChange={(val: string) => {
              manageValues({ langId: language.id, description: val });
            }}
            value={languageInfo?.info.description}
            className="cursor-pointer border-2 bg-inherit "
          />
          <p className="label-text-xs text-right text-primary">{t('charactersMax')}</p>
        </>
      ) : (
        <>
          <InputText
            title={t('UrlVideo')}
            required={true}
            id={`create-bag-title-${language.id}`}
            onChange={(val: string) => {
              manageValues({ langId: language.id, link: val });
            }}
            value={languageInfo?.info.link}
            className="cursor-pointer rounded-md border-2 bg-inherit px-4 py-2 focus:outline-none"
            type="search"
          />
          <p className="label-text-xs text-right text-primary">
            {
              'La URL puede ser una dirección absoluta ( https://example.com/to/path ) o relativa ( /to/path ). Solo se accepta URLs de YouTube o Videmo.'
            }
          </p>
        </>
      )}
    </div>
  );
};

export default UpdateItemsInfo;
