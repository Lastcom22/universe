/* eslint-disable jsx-a11y/alt-text */
/* eslint-disable @next/next/no-img-element */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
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
import { Tab, Tabs, TextField } from '@mui/material';
import type { Language, PageItemToTranslation, PageRepositoryItem, PageRepositoryItemCategory } from '@prisma/client';
import { useRouter } from 'next/router';
import { useState, type ChangeEvent } from 'react';
import TagCategories, { type FullRepositoryCategory } from './TagCategories';
import SimpleTextInput from '@/components/ui-component/SimpleTextInput';
import React from 'react';

interface Props extends WithSnackbarProps, WithUploadFileProps {
  pageId: string;
  categories: FullRepositoryCategory[];
  t: (str: string) => string;
  languages: Language[];
  item?: PageRepositoryItem & { translations: (PageItemToTranslation & { lang: Language })[]; categories: PageRepositoryItemCategory[] };
}

const LinkItem = ({ t, pageId, categories, languages, item, toggleToast, uploadFn }: Props) => {
  const [tab, setTab] = useState(0);

  const translate = useLocalizeOrDefault();
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const translatedDefault = languages.reduce((acc, lan) => ({ ...acc, [lan.abbreviation]: '' }), {} as { [key: string]: string });

  const [position, setPosition] = useState(item?.position ?? 0);
  const [title, setTitle] = useState(extractValueOrDefault(item, 'title', translatedDefault));
  const [body, setBody] = useState(extractValueOrDefault(item, 'body', translatedDefault));
  const [url, setUrl] = useState(extractValueOrDefault(item, 'url', translatedDefault));

  const defaultSelectedCategory =
    item?.categories?.map((it) => {
      const category = categories.find((ct) => ct.id === it.categoryId)
      return {
        id: it.categoryId,
        label: translate<PageItemToTranslation & { lang: Language }>(category!).title
      };
    }) ?? [];

  const [selectedCategories, setCategories] = useState<AutocompleteInput[]>(defaultSelectedCategory);

  const create = api.pages.addRepositoryItem.useMutation();
  const update = api.pages.updateRepositoryItem.useMutation();

  const [image, setImage] = useState<File[]>([]);

  const updateCategories = (selected: AutocompleteInput[]) => {
    setCategories(selected);
  };

  const createLink = async (action: 'ADD' | 'UPD' = 'ADD') => {
    let imageUrl = item?.image ?? '';
    let withImageSuccess = true;

    if (image && image.length > 0) {
      imageUrl =
        (
          await uploadFn(image, () => {
            withImageSuccess = false;
            toggleToast(t('upload_image_error'));
          })
        )[0] ?? '';
    }

    if (withImageSuccess) {
      create.reset();
      setLoading(true);

      await (action === 'ADD'
        ? create.mutateAsync({
          pageId,
          image: imageUrl,
          position,
          selectedCategories,
          translations: languages.map((lang) => {
            return {
              body: body[lang.abbreviation] ?? '',
              lang: lang.id,
              title: title[lang.abbreviation] ?? '',
              url: url[lang.abbreviation] ?? ''
            };
          })
        })
        : update.mutateAsync({
          pageId,
          linkId: item!.id,
          image: imageUrl,
          position,
          selectedCategories: getUpdatedCategories(selectedCategories, item?.categories ?? []) as { id: string; action: 'ADD' | 'DEL' }[],
          translations: languages.map((lang) => {
            return {
              body: body[lang.abbreviation] ?? '',
              lang: lang.id,
              title: title[lang.abbreviation] ?? '',
              url: url[lang.abbreviation] ?? ''
            };
          })
        })
      )
        .then(() => router.back())
        .catch((err) => console.log(err))
        .finally(() => setLoading(false));
    }
  };

  const onImageUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const value = e.target.files as FileList;

    if (!value) return;

    const fileList = Array.from(value);
    setImage(fileList);
  };

  return (
    <>
      <div className='bg-white w-full p-7'>
        <Tabs value={tab} onChange={(e, newVal) => setTab(newVal as number)}>
          {languages.map((lan, i) => {
            return <Tab label={lan.name} key={`${lan.abbreviation}-tab`} {...a11yProps(i)} />;
          })}
        </Tabs>
        {languages.map((lan, i) => {
          return (
            <TabPanel value={tab} index={i} key={lan.abbreviation} >
              <TextField
                value={title[lan.abbreviation]}
                onChange={(ev) => setTitle((prev) => ({ ...prev, [lan.abbreviation]: ev.target.value }))}
                label={t('title')}
              />
              <SimpleTextInput
                title={t('link_body')}
                id={lan?.id}
                changeText={(val) => setBody((prev) => ({ ...prev, [lan.abbreviation]: val }))}
                placeholder={t('link_body_description')}
                subtitle={t('max_100_chars')}
              />
              <TextField
                value={url[lan.abbreviation]}
                helperText={t('link.url_helper')}
                onChange={(ev) => setUrl((prev) => ({ ...prev, [lan.abbreviation]: ev.target.value }))}
                label={t('url')}
              />
            </TabPanel>
          );
        })}

        <div className='px-6'>
          <TextField value={position} type={'number'} onChange={(ev) => setPosition(parseInt(ev.target.value))} label={t('position')} />
          <TagCategories categories={categories} selectedCategories={selectedCategories} t={t} updateCategories={updateCategories} />
          <TextFieldWithTitle
            type="file"
            id="input-file-link-image"
            inputProps={{ multiple: false, accept: ['image'] }}
            required
            onChange={onImageUpload}
          />
          {item && item.image && <img src={item.image} />}
          {loading && <LoadingCircle />}
          {item && <Button classButton='text-white mt-3' disabled={loading} onClick={() => void createLink('UPD')} label={t('update_link_btn')} />}
          {!item && <Button classButton='text-white mt-3' disabled={loading} onClick={() => void createLink()} label={t('add_link_btn')} />}
        </div>
      </div>
    </>
  );
};

export default withSnackbar(withUploadFile(LinkItem));
