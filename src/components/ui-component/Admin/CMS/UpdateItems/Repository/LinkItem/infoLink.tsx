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

const UpdateItemLinkInfoRepository = ({
  language,
  languageInfo,
  manageValues,
}: {
  language: Language;
  languageInfo?: IdeaLanguageInputInfo;
  manageValues: ({ langId, name, description, link }: { langId: string; name?: string; description?: string, link?: string }) => void;
}) => {
  const t = useTranslations('AdminCms.page_directoryAndCollection');
  const modules: Record<string, string[][]> = {
    toolbar: [
      ['bold', 'italic', 'underline', 'strike'],
      ['link', 'clean'],
      ['code-block']
    ]
  };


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
          <TitleRequired required title={t('menu-item-body')} />
        <ReactQuill
          modules={modules}
          onChange={(val: string) => {
            manageValues({ langId: language.id, description: val });
          }}
          value={languageInfo?.info.description}
          className="cursor-pointer border-2 bg-inherit "
        />
        <p className="text-right text-[10px] text-primary">{t('charactersMax')}</p>

        <InputText
          title={'URL del enlace'}
          required={true}
          id={`create-bag-title-${language.id}`}
          onChange={(val: string) => {
            manageValues({ langId: language.id, link: val });
          }}
          value={languageInfo?.info.link}
          className="cursor-pointer rounded-md border-2 bg-inherit px-4 py-2 focus:outline-none"
          type="search"
        />
        <p className="text-right text-[10px] text-primary">{'La URL puede ser una dirección absoluta ( https://example.com/to/path ) o relativa ( /to/path ).'}</p>
    </div>
  );
};

export default UpdateItemLinkInfoRepository;