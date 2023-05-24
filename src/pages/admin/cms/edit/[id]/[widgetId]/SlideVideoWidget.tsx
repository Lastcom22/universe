import Button from '@/components/ui-component/Button';
import InputText from '@/components/ui-component/InputText';
import 'react-quill/dist/quill.snow.css';
import { Box, InputLabel, Tab, Tabs, Typography } from '@mui/material';
import type { Language, Page, PageToWidget, Widget } from '@prisma/client';
import { type GetServerSidePropsContext } from 'next';
import { useTranslations } from 'next-intl';
import React, { useEffect, useState, type ReactElement } from 'react';
import htmlEditButton from "quill-html-edit-button";

import dynamic from 'next/dynamic';

const ReactQuill = dynamic(() => import('react-quill'), { ssr: false });



interface TabPanelProps {
  children?: React.ReactNode;
  index: number;
  value: number;
}

function TabPanel(props: TabPanelProps) {
  const { children, value, index, ...other } = props;

  return (
    <div role="tabpanel" hidden={value !== index} id={`simple-tabpanel-${index}`} aria-labelledby={`simple-tab-${index}`} {...other}>
      {value === index && (
        <Box sx={{ p: 3 }}>
          <Typography>{children}</Typography>
        </Box>
      )}
    </div>
  );
}

function a11yProps(index: number) {
  return {
    id: `simple-tab-${index}`,
    'aria-controls': `simple-tabpanel-${index}`
  };
}

const SlideVideoWidget = ({ content, langs, updateFn }: { content: any; langs: Language[]; updateFn: (content: any) => void }) => {
  // [{type:'slideVideo', title: {es: "Bienvenido a #Innova", en: "Welcome to #Innova"}}]
  const t = useTranslations('AdminCms');
  const [value, setValue] = useState(0);
  const [data, setData] = useState<any>(content);

  const modules: Record<string, string[][]> = {
    toolbar: [
      ['bold', 'italic', 'underline', 'strike'],
      ['link', 'clean']
    ]
  };

  return (
    <>
      <Tabs value={value} onChange={(e, newVal) => setValue(newVal)}>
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
                  [lan.abbreviation]: { ...(prev.hasOwnProperty(lan.abbreviation) ? prev[lan.abbreviation] : {}), title: val }
                }));
              }}
              value={data.hasOwnProperty(lan.abbreviation) ? data[lan.abbreviation].title : ''}
            />
            <ReactQuill
              theme={'snow'}
              modules={modules}
              value={data.hasOwnProperty(lan.abbreviation) ? data[lan.abbreviation].desc : ''}
              onChange={(text) => {
                setData((prev) => ({
                  ...prev,
                  [lan.abbreviation]: { ...(prev.hasOwnProperty(lan.abbreviation) ? prev[lan.abbreviation] : {}), desc: text }
                }));
              }}
            />
          </TabPanel>
        );
      })}
      <Button
        primary
        label={t('update_btn')}
        onClick={() => {
          updateFn(data);
        }}
      />
    </>
  );
};

export default SlideVideoWidget