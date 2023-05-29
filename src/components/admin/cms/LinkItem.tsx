import Button from '@/components/ui-component/Button';
import LoadingCircle from '@/components/ui-component/LoadingCircle';
import TabPanel, { a11yProps } from '@/components/ui-component/TabPanel';
import TextFieldWithTitle from '@/components/ui-component/TextFieldWithTitle';
import withSnackbar, { type WithSnackbarProps } from '@/hoc/withSnackbar';
import withUploadFile, { type WithUploadFileProps } from '@/hof/withUploadFile';
import { api } from '@/utils/api';
import { Tab, Tabs, TextField } from '@mui/material';
import type { Language } from '@prisma/client';
import { useRouter } from 'next/router';
import { useState, type ChangeEvent } from 'react';
import TagCategories, { type FullRepositoryCategory } from './TagCategories';

const LinkItem = ({ t, pageId, categories, languages, toggleToast, uploadFn }: { pageId: string, categories: FullRepositoryCategory[], t: (str: string) => string; languages: Language[] } & WithSnackbarProps & WithUploadFileProps ) => {
  const [position, setPosition] = useState(0);
  const [tab, setTab] = useState(0);

  const [loading, setLoading] = useState(false)

  const router = useRouter()

  const [title, setTitle] = useState(languages.reduce((acc, lan) => ({ ...acc, [lan.abbreviation]: '' }), {} as { [key: string]: string }));
  const [body, setBody] = useState(languages.reduce((acc, lan) => ({ ...acc, [lan.abbreviation]: '' }), {} as { [key: string]: string }));
  const [url, setUrl] = useState(languages.reduce((acc, lan) => ({ ...acc, [lan.abbreviation]: '' }), {} as { [key: string]: string }));

	const create = api.pages.addRepositoryItem.useMutation()

  const [image, setImage] = useState<File[]>([]);

  const createLink = async () => {
    let imageUrl = '';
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
		await create
		  .mutateAsync({
			pageId,
			image: imageUrl,
			position,
			translations: languages.map((lang) => {
				return {
					body: body[lang.abbreviation] ?? "",
					lang: lang.id,
					title: title[lang.abbreviation] ?? "",
					url: url[lang.abbreviation] ?? ""
				}
			})		
		  })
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
            <TextField
              value={body[lan.abbreviation]}
              helperText={t('max_100_chars')}
              onChange={(ev) => setBody((prev) => ({ ...prev, [lan.abbreviation]: ev.target.value }))}
              label={t('body')}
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

      <TextField value={position} type={'number'} onChange={(ev) => setPosition(parseInt(ev.target.value))} label={t('position')} />
      <TagCategories categories={categories} t={t}/>
      <TextFieldWithTitle
        type="file"
        id="input-file-link-image"
        inputProps={{ multiple: false, accept: ['image'] }}
        required
        onChange={onImageUpload}
      />
	  {loading && <LoadingCircle />}
      <Button primary disabled={loading} onClick={() => void createLink()} label={t('add_link_btn')} />
    </>
  );
};

export default withSnackbar(withUploadFile(LinkItem));
