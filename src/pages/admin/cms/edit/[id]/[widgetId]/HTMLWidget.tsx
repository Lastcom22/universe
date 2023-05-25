import Button from '@/components/ui-component/Button';
import InputText from '@/components/ui-component/InputText';
import 'react-quill/dist/quill.snow.css';
import { Box, InputLabel, Tab, Tabs, TextareaAutosize, ToggleButton, ToggleButtonGroup, Typography } from '@mui/material';
import type { Language, Page, PageToWidget, Widget } from '@prisma/client';
import { type GetServerSidePropsContext } from 'next';
import { useTranslations } from 'next-intl';
import React, { useEffect, useState, type ReactElement } from 'react';
import TextAreaWithTitle from '@/components/ui-component/TextAreaWithTitle';
import CodeIcon from '@mui/icons-material/Code';
import parse from 'html-react-parser';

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

const HTMLWidget = ({ content, langs, updateFn }: { content: any; langs: Language[]; updateFn: (content: any) => void }) => {
  const t = useTranslations('AdminCms');
  const [value, setValue] = useState(0);
  const [viewing, setViewing] = useState<string | null>('code');
  const [data, setData] = useState<any>(content);

  const getDataForLan = (d: any, lan: Language) => {
	return d.hasOwnProperty(lan.abbreviation) ? d[lan.abbreviation] : ""
  }

  const handleViewing = (event: React.MouseEvent<HTMLElement>, newViewing: string | null) => {
    setViewing(newViewing);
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
                    setData({...data, [lan.abbreviation]: ev.target.value})
                  }}
                />
              )}
			  {viewing !== 'code' && (
				parse(getDataForLan(data, lan))
			  )}
            </div>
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

export default HTMLWidget;
