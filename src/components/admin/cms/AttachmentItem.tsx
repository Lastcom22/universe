/* eslint-disable @typescript-eslint/no-non-null-assertion */
import { type AutocompleteInput } from '@/components/ui-component/AutocompleteWithTitle';
import Button from '@/components/ui-component/Button';
import LoadingCircle from '@/components/ui-component/LoadingCircle';
import TabPanel, { a11yProps } from '@/components/ui-component/TabPanel';
import TextFieldWithTitle from '@/components/ui-component/TextFieldWithTitle';
import withSnackbar, { type WithSnackbarProps } from '@/hoc/withSnackbar';
import withUploadFile, { type WithUploadFileProps } from '@/hof/withUploadFile';
import useLocalizeOrDefault from '@/hooks/useLocalizeOrDefault';
import { api } from '@/utils/api';
import { extractValueOrDefault, getUpdatedCategories } from '@/utils/cms/utils';
import { FILETYPES_DOC } from '@/utils/config';
import { Tab, Tabs, TextField } from '@mui/material';
import type { Language, PageItemToTranslation, PageRepositoryItem, PageRepositoryItemCategory } from '@prisma/client';
import { useRouter } from 'next/router';
import { useState, type ChangeEvent } from 'react';
import TagCategories, { type FullRepositoryCategory } from './TagCategories';
import SimpleTextInput from '@/components/ui-component/SimpleTextInput';
import React from 'react';

const AttachmentItem = ({
  t,
  pageId,
  categories,
  languages,
  item,
  toggleToast,
  uploadFn
}: {
  pageId: string;
  item?: PageRepositoryItem & { translations: (PageItemToTranslation & { lang: Language })[]; categories: PageRepositoryItemCategory[] };
  categories: FullRepositoryCategory[];
  t: (str: string) => string;
  languages: Language[];
} & WithSnackbarProps &
  WithUploadFileProps) => {
  const [tab, setTab] = useState(0);

  const [loading, setLoading] = useState(false);

  const translate = useLocalizeOrDefault();
  const router = useRouter();

  const defaultSelectedCategory =
    item?.categories?.map((it) => {
      const category = categories.find((ct) => ct.id === it.categoryId);
      return {
        id: it.categoryId,
        label: translate<PageItemToTranslation & { lang: Language }>(category!).title
      };
    }) ?? [];

  const [selectedCategories, setCategories] = useState<AutocompleteInput[]>(defaultSelectedCategory);

  const translatedDefault = languages.reduce((acc, lan) => ({ ...acc, [lan.abbreviation]: '' }), {} as { [key: string]: string });
  const [position, setPosition] = useState(item?.position ?? 0);
  const [title, setTitle] = useState(extractValueOrDefault(item, 'title', translatedDefault));
  const [body, setBody] = useState(extractValueOrDefault(item, 'body', translatedDefault));

  const create = api.pages.addRepositoryFile.useMutation();
  const update = api.pages.updateRepositoryFile.useMutation();

  const [file, setFile] = useState<File[]>([]);

  const createFile = async (action: 'ADD' | 'UPD' = 'ADD') => {
    setLoading(true);
    const processedFile = {
      path: '',
      name: '',
      size: '',
      type: ''
    };
    let withAttachments = true;

    if (file && file.length > 0) {
      processedFile.name = file[0]?.name ?? '';
      processedFile.size = `${file[0]?.size ?? ''}`;
      processedFile.type = file[0]?.type ?? '';

      processedFile.path =
        (
          await uploadFn(file, () => {
            withAttachments = false;
            toggleToast(t('upload_file_error'));
          })
        )[0] ?? '';
    }

    if (withAttachments) {
      create.reset();
      await (action === 'ADD'
        ? create.mutateAsync({
          pageId,
          attachment: processedFile,
          position,
          selectedCategories,
          translations: languages.map((lang) => {
            return {
              body: body[lang.abbreviation] ?? '',
              lang: lang.id,
              title: title[lang.abbreviation] ?? ''
            };
          })
        })
        : update.mutateAsync({
          attachmentId: item!.id,
          pageId,
          attachment: processedFile,
          position,
          selectedCategories: getUpdatedCategories(selectedCategories, item?.categories ?? []) as { id: string; action: 'ADD' | 'DEL' }[],
          translations: languages.map((lang) => {
            return {
              body: body[lang.abbreviation] ?? '',
              lang: lang.id,
              title: title[lang.abbreviation] ?? ''
            };
          })
        })
      )
        .then(() => router.back())
        .catch((err) => console.log(err))
        .finally(() => setLoading(false));
    }
  };

  const updateCategories = (selected: AutocompleteInput[]) => {
    setCategories(selected);
  };

  const onfileUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const value = e.target.files as FileList;

    if (!value) return;

    const fileList = Array.from(value);
    setFile(fileList);
  };

  return (
    <>
      <div className='bg-white w-full p-8'>
        <Tabs value={tab} onChange={(e, newVal) => setTab(newVal as number)}>
          {languages.map((lan, i) => {
            return <Tab label={lan.name} key={`${lan.abbreviation}-tab`} {...a11yProps(i)} />;
          })}
        </Tabs>
        {languages.map((lan, i) => {
          return (
            <TabPanel value={tab} index={i} key={lan.abbreviation}>
              <TextField
                value={title[lan.abbreviation]}
                onChange={(ev) => setTitle((prev) => ({ ...prev, [lan.abbreviation]: ev.target.value }))}
                label={t('title')}
              />
              <SimpleTextInput
                title={t('attachment_body')}
                id={lan?.id}
                changeText={(ev) => setBody((prev) => ({ ...prev, [lan.abbreviation]: ev.target.value }))}
                placeholder={t('attachment_body_description')}
                subtitle={t('max_100_chars')}
              />
            </TabPanel>
          );
        })}

        <div className='px-6'>
          <TextField value={position} type={'number'} onChange={(ev) => setPosition(parseInt(ev.target.value))} label={t('position')} />
          <TextFieldWithTitle
            type="file"
            id="input-file-attachments"
            inputProps={{ multiple: false, accept: FILETYPES_DOC }}
            required
            onChange={onfileUpload}
          />
          <TagCategories categories={categories} t={t} selectedCategories={selectedCategories} updateCategories={updateCategories} />
          {loading && <LoadingCircle />}
          {item && <Button classButton='text-white' disabled={loading} onClick={() => void createFile('UPD')} label={t('update_file_btn')} />}
          {!item && <Button classButton='text-white' disabled={loading} onClick={() => void createFile()} label={t('add_file_btn')} />}
        </div>
      </div>
    </>
  );
};

export default withSnackbar(withUploadFile(AttachmentItem));
