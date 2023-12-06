/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-non-null-assertion */
import InputText from '@/components/ui-component/InputText';
import 'react-quill/dist/quill.snow.css';
import withUploadFile, { type WithUploadFileProps } from '@/hof/withUploadFile';
import { InputLabel, Tab, Tabs, CircularProgress } from '@mui/material';
import type { Language } from '@prisma/client';
import React, { type BaseSyntheticEvent, useEffect, useState } from 'react';

import dynamic from 'next/dynamic';
import TabPanel, { a11yProps } from '@/components/ui-component/TabPanel';
import TextFieldWithTitle from '../../TextFieldWithTitle';

const ReactQuill = dynamic(() => import('react-quill'), { ssr: false });

export type SlideVideoContent = {
  [key: string]: {
    desc: string;
    title: string;
    url?: string;
    type?: string;
  };
};

const SlideVideoWidget = ({
  content,
  langs,
  updateFn,
  uploadFn
}: {
  content: SlideVideoContent;
  langs: Language[];
  updateFn: (content: SlideVideoContent) => void;
} & WithUploadFileProps) => {
  const [value, setValue] = useState(0);
  const [data, setData] = useState<SlideVideoContent>(content);
  const [isLoadingMultimedia, setLoadingMultimedia] = useState(false);
  const [loading, setLoading] = useState(false);

  const modules: Record<string, string[][]> = {
    toolbar: [['bold', 'italic', 'underline', 'strike'], ['link', 'clean'], ['code-block']]
  };

  const HandelClickSave = async (lan: Language, file:File[]) => {
    let imageUrl = '';
    const type = file[0]?.type;
    let withImageSuccess = true;

    if (file && file.length > 0) {
      setLoading(true)
      imageUrl =
        (
          await uploadFn(file, () => {
            withImageSuccess = false;
            console.log('error');
            setLoading(false)
          })
        )[0] ?? '';
    }

    if (withImageSuccess) {
      setData((prev) => ({
        ...prev,
        [lan.abbreviation]: { ...(prev.hasOwnProperty(lan.abbreviation) ? prev[lan.abbreviation] : {}), url: imageUrl, type: type } as {
          desc: string;
          url: string;
          type: string;
          title: string;
        }
      }));
      setLoadingMultimedia(true)
    }
    
    setLoading(false)
  };

  const onImageUpload = (e: BaseSyntheticEvent, lan: Language) => {
    const value = e.target.files as FileList;

    if (!value) return;

    const fileList = Array.from(value);
    HandelClickSave(lan,fileList).catch((err)=> console.log(err))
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
                    url: string;
                    type: string;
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
                    url: string;
                    type: string;
                    title: string;
                  }
                }));
              }}
            />
            <TextFieldWithTitle
              title={'Imagen o video'}
              required={false}
              succes={isLoadingMultimedia}
              id="input-file-image-video"
              subtitle={'Imagen o Video'}
              type={'file'}
              onChange={(e)=>onImageUpload(e, lan)}
              inputProps={{ multiple: false, accept: ['image/*', 'video/*'] }}
            />
          </TabPanel>
        );
      })}
      {loading && (
        <div className="fixed left-0 top-0 z-50 flex h-full w-full items-center justify-center bg-black bg-opacity-50">
          <CircularProgress className="text-secondary" />
        </div>
      )}
    </>
  );
};

export default withUploadFile(SlideVideoWidget);
