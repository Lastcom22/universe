/* eslint-disable @typescript-eslint/no-unsafe-member-access */
import { useRef, useState, type SyntheticEvent, type BaseSyntheticEvent, useMemo } from 'react';
import { useTranslations } from 'next-intl';

import { api } from '@/utils/api';
import InputText from '@/components/ui-component/InputText';
import Select from '@/components/ui-component/Select';
import Button from '@/components/ui-component/Button';
import TextFieldWithTitle from '@/components/ui-component/TextFieldWithTitle';
import { Alert, Snackbar, TextField } from '@mui/material';
import AutocompleteWithTitle from '@/components/ui-component/AutocompleteWithTitle';
import { type AutocompleteRenderInputParams } from '@mui/material';
import { faFileLines } from '@fortawesome/free-solid-svg-icons';
import 'react-quill/dist/quill.snow.css';
import SimpleTextInput from '@/components/ui-component/SimpleTextInput';
import { useRouter } from 'next/router';
import uploadFile from '@/hooks/uploadFile';
import { type SelectInput } from '@/components/ui-component/Select';
import { type AutocompleteInput } from '@/components/ui-component/AutocompleteWithTitle';
import AutocompleteWithTitleFreesolo from '@/components/ui-component/AutocompleteWithTitleFreesolo';
import { FILETYPES_DOC } from '@/utils/config';
import LoadingCircle from '@/components/ui-component/LoadingCircle';

import withSnackbar, {type WithSnackbarProps} from '@/hoc/withSnackbar';

const CreateIdea = ({toggleToast}: WithSnackbarProps) => {
  const t = useTranslations('CreateIdea');
  const router = useRouter();

  const { data: categoryData } = api.category.getAll.useQuery();
  const { data: languageData } = api.language.getAll.useQuery();
  const { data: tagData } = api.tag.getAll.useQuery();
  const { data: usersData } = api.users.getAll.useQuery();

  const createIdeaMutation = api.ideas.create.useMutation();

  const textTitle = useRef<HTMLInputElement>(null);
  const [description, setDescription] = useState('');
  const [loading, setLoading] = useState(false);
  const categoryName = useRef<HTMLSelectElement>(null);
  const languageName = useRef<HTMLSelectElement>(null);

  const [image, setImage] = useState<File[]>([]);
  const [attachment, setAttachment] = useState<File[]>([]);

  const [autoCompleteValueTag, setAutoCompleteValueTag] = useState<string[]>([]);
  const [autoCompleteValueAuthor, setAutoCompleteValueAuthor] = useState<AutocompleteInput[]>([]);

  //Transform array of categories into an array of {value: string, text: string} since it is what select needs to work properly
  const categories: SelectInput[] = useMemo(() => {
    return (
      categoryData?.reduce(
        (acc, item) => {
          return [...acc, { value: item.id, text: item.name }];
        },
        [{ value: null, text: t('category.description') }] as SelectInput[]
      ) ?? []
    );
  }, [categoryData, t]);

  //Transform array of languages into an array of {value: string, text: string} since it is what select needs to work properly
  const languages: SelectInput[] = useMemo(() => {
    return (
      languageData?.reduce(
        (acc, item) => {
          return [...acc, { value: item.id, text: item.name }];
        },
        [{ value: null, text: t('language.description') }] as SelectInput[]
      ) ?? []
    );
  }, [languageData, t]);

  const optionsTags = useMemo(() => {
    return (
      tagData?.map((option) => option.name) ?? []
    );
  }, [tagData]);

  const optionsAuthors = useMemo(() => {
    return (
      usersData?.map((option) => {
        return { id: option.id, label: option.email ?? '' };
      }) ?? []
    );
  }, [usersData]);

  const fileNames = useMemo(() => {
    return attachment.reduce((acc, item) => {
      return acc + item.name;
    }, ' ');
  }, [attachment]);

  const imagesNames = useMemo(() => {
    return image.reduce((acc, item) => {
      return acc + item.name;
    }, ' ');
  }, [image]);

  const createIdea = async (extraParams: { state: 'DRAFT' | 'PUBLISHED' | 'DELETED' }) => {
    let imageUrl = '';
    let attachmentUrls: string[] = [];
    let withImageSuccess = true;
    let withAttachmentSuccess = true;

    toggleToast(t('upload_file_error'))
    return
    if (image && image.length > 0) {
      const uploadedFileUrl = await uploadFile(image).catch((err) => {
        withImageSuccess = false;
		toggleToast(t('upload_image_error'))
      });
      imageUrl = uploadedFileUrl && uploadedFileUrl.length > 0 ? uploadedFileUrl[0] ?? '' : '';
    }

    if (attachment && attachment.length > 0) {
      attachmentUrls =
        (await uploadFile(attachment).catch((err) => {
          withAttachmentSuccess = false;
          toggleToast(t('upload_file_error'))
        })) ?? [];
    }

    if (withImageSuccess && withAttachmentSuccess) {
      createIdeaMutation.reset();
      setLoading(true);
      await createIdeaMutation
        .mutateAsync({
          categoryId: categoryName.current?.value ?? '',
          title: textTitle.current?.value ?? '',
          description: description,
          languageId: languageName.current?.value ?? '',
          tags: autoCompleteValueTag,
          authors: autoCompleteValueAuthor.map((x) => x.id),
          image: imageUrl,
          attachments: attachmentUrls,
          ...extraParams
        })
        .then((idea) => router.push(`/ideas/${idea.id}/view`))
        .catch((err) => console.log(err))
        .finally(() => setLoading(false));
    }
  };

  const advice = (
    <p>
      {t('advice.paraph_1')}
      <br />
      <br />
      <b>{t('advice.strong')} </b> {t('advice.paraph_2')}
    </p>
  );

  const onImageUpload = (e: BaseSyntheticEvent) => {
    const value = e.target.files as FileList;

    if (!value) return;

    const fileList = Array.from(value);
    setImage(fileList);
  };

  const onAttachmentUpload = (e: BaseSyntheticEvent) => {
    const value = e.target.files as FileList;

    if (!value) return;

    const fileList = Array.from(value);
    setAttachment(fileList);
  };
  
  return (
    <>      
      <div className="w-4/6 bg-white px-5 pb-10 shadow shadow-gray-400">
        <InputText
          label={t('title.title')}
          required={true}
          id="create-idea-title"
          ref={textTitle}
          className="rounded-md border-2 px-4 py-2 focus:outline-none"
          type="search"
          placeholder={t('title.description')}
          subtitle={t('title.subtitle')}
        />
        <SimpleTextInput
          label={t('body.title')}
          required={true}
          theme="snow"
          changeText={(txt) => setDescription(txt)}
          textValue={description}
          id="create-idea-description"
          placeholder={t('body.description')}
          selectorContainer={t('body.description')}
          subtitle={t('body.subtitle')}
        />
        <TextFieldWithTitle
          label={t('addImage.title')}
          required={false}
          id="input-file-image-idea"
          subtitle={t('addImage.subtitle')}
          type={'file'}
          onChange={onImageUpload}
          fileNames={imagesNames}
          inputProps={{ multiple: false, accept: ['image/*'] }}
        />
        <Select
          label={t('category.title')}
          required={true}
          ref={categoryName}
          className="rounded-md border-2 px-4 py-2 focus:outline-none"
          id="Category-select"
          options={categories}
          subtitle={t('category.subtitle')}
        />
        <Select
          label={t('language.title')}
          required={true}
          ref={languageName}
          className="rounded-md border-2 px-4 py-2 focus:outline-none "
          id="language-select"
          options={languages}
          containerClassName="border-b"
          subtitle={t('language.subtitle')}
        />
        <AutocompleteWithTitleFreesolo
          label={t('tags.title')}
          required={false}
          id="tags-of-ideas"
          value={autoCompleteValueTag}
          onChange={(event: SyntheticEvent, value: string | string[] | null) => {
           setAutoCompleteValueTag(value as string[]);
          }}
          multiple={true}
          options={optionsTags}
          renderInput={(params: AutocompleteRenderInputParams) => <TextField {...params} label={t('tags.description')} />}
          subtitle={t('tags.subtitle')}
        />

        <TextFieldWithTitle
          label={t('addAttachment.title')}
          required={false}
          id="input-file-attachment-idea"
          subtitle={t('addAttachment.subtitle')}
          type={'file'}
          onChange={onAttachmentUpload}
          fileNames={fileNames}
          inputProps={{
            multiple: true,
            accept: FILETYPES_DOC
          }}
        />

        <div className="mb-2 border-b">
          <AutocompleteWithTitle
            label={t('users.title')}
            id="authors-of-ideas"
            value={autoCompleteValueAuthor}
            onChange={(event: SyntheticEvent, value: (string | AutocompleteInput) | (string | AutocompleteInput)[] | null) => {
              setAutoCompleteValueAuthor(value as AutocompleteInput[]);
            }}
            multiple={true}
            options={optionsAuthors}
            renderInput={(params: AutocompleteRenderInputParams) => <TextField {...params} label={t('users.description')} />}
            containerClassName=""
            subtitle={t('users.subtitle')}
            advice={advice}
          />
        </div>
        <div className="flex flex-1 flex-row items-end">
          <Button
            classButton="bg-white text-stone-950"
            iconLeft={faFileLines}
            label={t('save_draft')}
            onClick={() => {
              createIdea({ state: 'DRAFT' }).catch((err) => console.log(err));
            }}
          />

          <div className="flex flex-1 flex-col items-end">
            <Button
              classButton="w-56 text-white"
              disabled={loading}
              label={t('send_idea')}
              onClick={() => {
                createIdea({ state: 'PUBLISHED' }).catch((err) => console.log(err));
              }}
            />
          </div>
        </div>
      </div>
      {loading && <LoadingCircle/>}
    </>
  );
};

export default withSnackbar(CreateIdea)