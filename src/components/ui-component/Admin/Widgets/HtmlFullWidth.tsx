/* eslint-disable @typescript-eslint/no-non-null-assertion */
import 'react-quill/dist/quill.snow.css';
import { Tab, Tabs, TextareaAutosize, ToggleButton, ToggleButtonGroup } from '@mui/material';
import type { Language } from '@prisma/client';
import React, { useEffect, useState } from 'react';
import CodeIcon from '@mui/icons-material/Code';
import TabPanel, { a11yProps } from '@/components/ui-component/TabPanel';
import { ParceHtmlDOMPurify } from '@/utils/sanitizedHtml';

export type HTMLContent = {
  [key: string]: string;
};

const HtmlFullWidthWidget = ({
  content,
  langs,
  updateFn
}: {
  content: HTMLContent;
  langs: Language[];
  updateFn: (content: HTMLContent) => void;
}) => {
  const [value, setValue] = useState(0);
  const [viewing, setViewing] = useState<string | null>('code');
  const [data, setData] = useState<HTMLContent>(content);

  const getDataForLan = (d: HTMLContent, lan: Language) => {
    return d.hasOwnProperty(lan.abbreviation) ? d[lan.abbreviation]! : '';
  };

  const handleViewing = (event: React.MouseEvent<HTMLElement>, newViewing: string | null) => {
    setViewing(newViewing);
  };

  useEffect(() => {
    updateFn(data);
  }, [updateFn, data]);

  return (
    <>
      <Tabs value={value} onChange={(e, newVal: number) => setValue(newVal)}>
        {langs.map((lan, i) => {
          return <Tab label={lan.name} key={`${lan.abbreviation}-tab`} {...a11yProps(i)} />;
        })}
      </Tabs>
      {langs.map((lan, i) => {
        return (
          <TabPanel value={value} index={i} key={lan.abbreviation} className="mb-5">
            <div>
              <ToggleButtonGroup value={viewing} exclusive onChange={handleViewing} aria-label="text alignment">
                <ToggleButton value="code" aria-label="view code" className={`${viewing === 'code' ? 'bg-slate-500' : ''}`}>
                  <CodeIcon />
                </ToggleButton>
              </ToggleButtonGroup>
              {viewing === 'code' && (
                <TextareaAutosize
                  value={getDataForLan(data, lan)}
                  className={`my-2 block w-full rounded-md border-2 border-[#ccc] p-1 px-4 py-6 text-[#555] focus:outline-none disabled:cursor-not-allowed disabled:bg-[#eee]`}
                  onChange={(ev) => {
                    setData({ ...data, [lan.abbreviation]: ev.target.value });
                  }}
                />
              )}
              {viewing !== 'code' && <div className="quill-content"> {ParceHtmlDOMPurify(getDataForLan(data, lan))} </div>}
            </div>
          </TabPanel>
        );
      })}
    </>
  );
};

export default HtmlFullWidthWidget;
