/* eslint-disable @typescript-eslint/no-unnecessary-type-assertion */
/* eslint-disable @typescript-eslint/no-non-null-assertion */
import 'react-quill/dist/quill.snow.css';
import { InputLabel, Tab, Tabs } from '@mui/material';
import type { Language } from '@prisma/client';
import React, { useEffect, useState } from 'react';
import TabPanel, { a11yProps } from '@/components/ui-component/TabPanel';
import Select, { type SelectChangeEvent } from '@mui/material/Select';
import MenuItem from '@mui/material/MenuItem';
import { useTranslations } from 'next-intl';
import { useRouter } from 'next/router';
import Button from '../../Button';

export type RankingContent = {
  [key: string]: {
    desc: string;
    title: string;
  };
};

const RankingUsersWidget = ({
  content,
  langs,
  updateFn
}: {
  content: RankingContent;
  langs: Language[];
  updateFn: (content: RankingContent) => void;
}) => {
  const [value, setValue] = useState(0);
  const [data, setData] = useState<RankingContent>(content);
  const router = useRouter();

  const t = useTranslations('AdminCms');

  const handleChange = (event: SelectChangeEvent<string>, lan: { id?: string; name?: string; abbreviation: string; active?: boolean }) => {
    setData((prev) => ({
      ...prev,
      [lan.abbreviation]: {
        ...(prev.hasOwnProperty(lan.abbreviation) ? prev[lan.abbreviation] : {}),
        desc: event.target.value
      } as unknown as {
        desc: string;
        title: string;
      }
    }));
  };

  const handelClickAdd = () => {
    void router.push(`/admin/config/ranking`);
  };
  useEffect(() => {
    updateFn(data);
  }, [updateFn, data]);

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
            <InputLabel sx={{ mt: 7 }} id="demo-simple-select-label">
              {t('chooseType')}
            </InputLabel>
            <Select
              labelId="demo-simple-select-label"
              className="w-full"
              sx={{ width: 250 }}
              id="demo-simple-select"
              value={data.hasOwnProperty(lan.abbreviation) ? data[lan.abbreviation]!.desc : ''}
              label="Chosee ranking"
              onChange={(event) => handleChange(event, lan)}
            >
              <MenuItem value="points">{t('points')}</MenuItem>
              <MenuItem value="manual">{t('manual')}</MenuItem>
            </Select>
            {data[lan.abbreviation]?.desc && data[lan.abbreviation]?.desc === 'manual' && (
              <Button classButton="my-4" label={t('seeUser')} onClick={handelClickAdd} />
            )}
          </TabPanel>
        );
      })}
    </>
  );
};

export default RankingUsersWidget;
