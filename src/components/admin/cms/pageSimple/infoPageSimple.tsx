import { useTranslations } from 'next-intl';
import { TextareaAutosize, ToggleButton, ToggleButtonGroup } from '@mui/material';
import { type Language } from '@prisma/client';
import CodeIcon from '@mui/icons-material/Code';
import InputText from '@/components/ui-component/InputText';
import React, { useState } from 'react';
import { ParceHtmlDOMPurify } from '@/utils/sanitizedHtml';

export type IdeaLanguageInputInfo = {
  languageId: string;
  info: {
    name: string | undefined;
    description: string | undefined;
  };
};

const PageSimpleInfo = ({
  language,
  languageInfo,
  manageValues
}: {
  language: Language;
  languageInfo?: IdeaLanguageInputInfo;
  manageValues: ({ langId, name, description }: { langId: string; name?: string; description?: string }) => void;
}) => {
  const t = useTranslations('AdminCms.page_directoryAndCollection');
  const [viewing, setViewing] = useState<string | null>('code');
  const handleViewing = (event: React.MouseEvent<HTMLElement>, newViewing: string | null) => {
    setViewing(newViewing);
  };

  return (
    <div className="rounded-lg bg-slate-100 px-3 py-1">
      <InputText
        title={t('menu-item-title')}
        required={true}
        id={`create-bag-title-${language.id}`}
        onChange={(val: string) => {
          manageValues({ langId: language.id, name: val });
        }}
        value={languageInfo?.info.name}
        className="cursor-pointer rounded-md border bg-inherit px-4 py-2 focus:outline-none"
        type="search"
      />
      <div>
        <ToggleButtonGroup value={viewing} exclusive onChange={handleViewing} aria-label="text alignment">
          <ToggleButton value="code" aria-label="view code" className={`${viewing === 'code' ? 'bg-slate-500' : ''}`}>
            <CodeIcon />
          </ToggleButton>
        </ToggleButtonGroup>
        {viewing === 'code' && (
          <TextareaAutosize
            title={t('menu-item-body')}
            value={languageInfo?.info.description}
            required={true}
            placeholder="HTML"
            style={{ minHeight: '90px' }}
            className={`my-2 block w-full rounded-md border border-[#ccc] bg-inherit p-1 px-4 py-6 text-[#555] focus:outline-none disabled:cursor-not-allowed disabled:bg-[#eee]`}
            onChange={(val) => {
              manageValues({ langId: language.id, description: val.target.value });
            }}
          />
        )}
        {viewing !== 'code' && <div className='quill-content'> {ParceHtmlDOMPurify(languageInfo?.info.description ?? '')}</div>}
      </div>
    </div>
  );
};

export default PageSimpleInfo;
