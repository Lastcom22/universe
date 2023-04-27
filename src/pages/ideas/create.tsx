/* eslint-disable @typescript-eslint/no-unsafe-member-access */
import { type ReactElement, useRef, useState, type SyntheticEvent, type BaseSyntheticEvent, useMemo } from 'react';
import { useTranslations } from 'next-intl';
import Layout from '@/layout';
import { getLocaleMessages } from '@/utils/messages';
import { api } from '@/utils/api';
import InputText from '@/components/ui-component/InputText';
import Select from '@/components/ui-component/Select';
import Button from '@/components/ui-component/Button';
import TextFieldWithTitle from '@/components/ui-component/TextFieldWithTitle';
import { TextField } from '@mui/material';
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

const CreateIdea = ({}) => {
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

    if (image && image.length > 0) {
      const uploadedFileUrl = await uploadFile(image).catch((err) => {
        console.log(err);
        withImageSuccess = false;
      });
      imageUrl = uploadedFileUrl && uploadedFileUrl.length > 0 ? uploadedFileUrl[0] ?? '' : '';
    }

    if (attachment && attachment.length > 0) {
      attachmentUrls =
        (await uploadFile(attachment).catch((err) => {
          console.log(err);
          withAttachmentSuccess = false;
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
    } else {
      // TOAST ERROR
      console.log({ withImageSuccess, withAttachmentSuccess });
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
            accept: [
              'application/pdf',
              'application/vnd.ms-excel',
              'application/msword',
              'application/vnd.ms-powerpoint',
              'application/zip',
              'application/x-7z-compressed'
            ]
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
      {loading && (
        <div className="fixed top-0 z-50 h-full w-full backdrop-brightness-50">
          <div role="status" className="absolute top-1/2 left-1/2">
            <svg
              aria-hidden="true"
              className="mr-2 h-8 w-8 animate-spin fill-secondary text-gray-200 dark:text-primary"
              viewBox="0 0 100 101"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                d="M100 50.5908C100 78.2051 77.6142 100.591 50 100.591C22.3858 100.591 0 78.2051 0 50.5908C0 22.9766 22.3858 0.59082 50 0.59082C77.6142 0.59082 100 22.9766 100 50.5908ZM9.08144 50.5908C9.08144 73.1895 27.4013 91.5094 50 91.5094C72.5987 91.5094 90.9186 73.1895 90.9186 50.5908C90.9186 27.9921 72.5987 9.67226 50 9.67226C27.4013 9.67226 9.08144 27.9921 9.08144 50.5908Z"
                fill="currentColor"
              />
              <path
                d="M93.9676 39.0409C96.393 38.4038 97.8624 35.9116 97.0079 33.5539C95.2932 28.8227 92.871 24.3692 89.8167 20.348C85.8452 15.1192 80.8826 10.7238 75.2124 7.41289C69.5422 4.10194 63.2754 1.94025 56.7698 1.05124C51.7666 0.367541 46.6976 0.446843 41.7345 1.27873C39.2613 1.69328 37.813 4.19778 38.4501 6.62326C39.0873 9.04874 41.5694 10.4717 44.0505 10.1071C47.8511 9.54855 51.7191 9.52689 55.5402 10.0491C60.8642 10.7766 65.9928 12.5457 70.6331 15.2552C75.2735 17.9648 79.3347 21.5619 82.5849 25.841C84.9175 28.9121 86.7997 32.2913 88.1811 35.8758C89.083 38.2158 91.5421 39.6781 93.9676 39.0409Z"
                fill="currentFill"
              />
            </svg>
            <span className="sr-only">Loading...</span>
          </div>
        </div>
      )}
    </>
  );
};

CreateIdea.getLayout = function getLayout(page: ReactElement) {
  return <Layout>{page}</Layout>;
};

CreateIdea.messages = ['CreateIdea', ...Layout.messages];

export default CreateIdea;

export async function getServerSideProps() {
  const messages = await getLocaleMessages('en', CreateIdea.messages);

  return {
    props: {
      messages
    }
  };
}
