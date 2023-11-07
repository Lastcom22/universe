/* eslint-disable @typescript-eslint/no-unnecessary-type-assertion */
/* eslint-disable @typescript-eslint/no-non-null-assertion */
import 'react-quill/dist/quill.snow.css';
import { InputLabel, Tab, Tabs } from '@mui/material';
import type { Language } from '@prisma/client';
import React, { useState } from 'react';
import TabPanel, { a11yProps } from '@/components/ui-component/TabPanel';
import { useTranslations } from 'next-intl';
import { useRouter } from 'next/router';
import Button from '../../Button';

export type CarrouselContent = {
  [key: string]: {
    desc: string;
    title: string;
  };
};

const CarrouselWidget = ({
  content,
  langs,
  updateFn
}: {
  content: CarrouselContent;
  langs: Language[];
  updateFn: (content: CarrouselContent) => void;
}) => {
  const [value, setValue] = useState(0);
  const router = useRouter();

  console.log(content, updateFn)

  const t = useTranslations('AdminCms');


  const handelClickAdd = () => {
    void router.push(`/admin/config/cms_carousels`)
  }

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
            <Button classButton='justify-end my-4' label={t('seeUser')} onClick={handelClickAdd}/>
          </TabPanel>
        );
      })}
    </>
  );
};

export default CarrouselWidget;