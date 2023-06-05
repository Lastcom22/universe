/* eslint-disable @typescript-eslint/no-non-null-assertion */
import Button from '@/components/ui-component/Button';
import InputText from '@/components/ui-component/InputText';
import 'react-quill/dist/quill.snow.css';
import { InputLabel, Tab, Tabs } from '@mui/material';
import type { Language } from '@prisma/client';
import { useTranslations } from 'next-intl';
import React, { useEffect, useState } from 'react';

import dynamic from 'next/dynamic';
import TabPanel, { a11yProps } from '@/components/ui-component/TabPanel';

const ReactQuill = dynamic(() => import('react-quill'), { ssr: false });

export type SlideVideoContent = {
  [key: string]: {
    desc: string;
    title: string;
  };
};

const SlideVideoWidget = ({
  content,
  langs,
  updateFn
}: {
  content: SlideVideoContent;
  langs: Language[];
  updateFn: (content: SlideVideoContent) => void;
}) => {
  const t = useTranslations('AdminCms');
  const [value, setValue] = useState(0);
  const [data, setData] = useState<SlideVideoContent>(content);

  const modules: Record<string, string[][]> = {
    toolbar: [
      ['bold', 'italic', 'underline', 'strike'],
      ['link', 'clean'],
      ['code-block']
    ]
  };


  useEffect(() => {
    updateFn(data);
  }, [])

  return (
    <>
      <Tabs value={value} onChange={(e, newVal) => setValue(newVal as number)}>
        {langs.map((lan, i) => {
          return <Tab label={lan.name} key={`${lan.abbreviation}-tab`} {...a11yProps(i)} />;
        })}
      </Tabs>
      {langs.map((lan, i) => {
        return (
          <TabPanel value={value} index={i} key={lan.abbreviation} className="mb-5">
            <InputLabel>{lan.name}</InputLabel>
            <InputText
              id={`slideVide_title_${lan.abbreviation}`}
              type={'text'}
              onChange={(val) => {
                setData((prev) => ({
                  ...prev,
                  [lan.abbreviation]: {
                    ...(prev.hasOwnProperty(lan.abbreviation) ? prev[lan.abbreviation] : {}),
                    title: val as string
                  } as {
                    desc: string;
                    title: string;
                  }
                }));
              }}
              value={data.hasOwnProperty(lan.abbreviation) ? data[lan.abbreviation]!.title : ''}
            />
            <ReactQuill
              theme={'snow'}
              modules={modules}
              value={data.hasOwnProperty(lan.abbreviation) ? data[lan.abbreviation]!.desc : ''}
              onChange={(text) => {
                setData((prev) => ({
                  ...prev,
                  [lan.abbreviation]: { ...(prev.hasOwnProperty(lan.abbreviation) ? prev[lan.abbreviation] : {}), desc: text } as {
                    desc: string;
                    title: string;
                  }
                }));
              }}
            />
          </TabPanel>
        );
      })}      
    </>
  );
};

export default SlideVideoWidget;
