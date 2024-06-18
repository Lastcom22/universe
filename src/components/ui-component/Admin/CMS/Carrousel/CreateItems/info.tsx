import { useTranslations } from 'next-intl';
import { type Language } from '@prisma/client';
import InputText from '@/components/ui-component/InputText';
import CodeIcon from '@mui/icons-material/Code';
import TitleRequired from '@/components/ui-component/TitleRequired';
import { TextareaAutosize, ToggleButton, ToggleButtonGroup } from '@mui/material';
import { useState } from 'react';
import { ParceHtmlDOMPurify } from '@/utils/sanitizedHtml';

export type IdeaLanguageInputInfo = {
  languageId: string;
  info: {
    name: string | undefined;
    description: string | undefined;
    link: string | undefined;
  };
};

const AddItemInfo = ({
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

  const [viewing, setViewing] = useState<string | null>('code');

  const handleViewing = (event: React.MouseEvent<HTMLElement>, newViewing: string | null) => {
    setViewing(newViewing);
  };


  return (
    <div className="cursor-pointer rounded-lg bg-slate-100 py-1 px-3">
      <InputText
        title={t('title')}
        required={true}
        id={`create-bag-title-${language.id}`}
        onChange={(val: string) => {
          manageValues({ langId: language.id, name: val });
        }}
        value={languageInfo?.info.name}
        className="cursor-pointer rounded-md bg-inherit px-4 py-2 focus:outline-none"
        type="search"
      />

      {type === 'SLIDE' ? (
        <>
          <TitleRequired required title={t('body')} />
          <div>
              <ToggleButtonGroup value={viewing} exclusive onChange={handleViewing} aria-label="text alignment">
                <ToggleButton value="code" aria-label="view code" className={`${viewing === 'code' ? 'bg-slate-500' : ''}`}>
                  <CodeIcon />
                </ToggleButton>
              </ToggleButtonGroup>
              {viewing === 'code' && (
                <TextareaAutosize
                value={languageInfo?.info.description}
                className={`my-2 block w-full rounded-md border border-[#ccc] bg-inherit p-1 px-4 py-6 text-[#555] focus:outline-none disabled:cursor-not-allowed disabled:bg-[#eee]`}
                  onChange={(ev) => {
                    manageValues({ langId: language.id, description: ev.target.value });
                  }}
                />
              )}
              {viewing !== 'code' && <div className='quill-content'>{ParceHtmlDOMPurify(languageInfo?.info.description ?? '')}</div> }
            </div>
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
            className="cursor-pointer rounded-md bg-inherit px-4 py-2 focus:outline-none"
            type="search"
          />
          <p className="label-text-xs text-right text-primary">
            {
              t('desVideo')
            }
          </p>
        </>
      )}
    </div>
  );
};

export default AddItemInfo;
