/* eslint-disable @typescript-eslint/no-unsafe-member-access */
import { type ReactElement, useRef, useState, useCallback, type SyntheticEvent, type BaseSyntheticEvent, useMemo} from 'react';
import { useTranslations } from 'next-intl';
import Layout from '@/layout';
import { api } from '@/utils/api';
import InputText from '@/components/ui-component/InputText';
import Select from '@/components/ui-component/Select';
import Button from '@/components/ui-component/Button';
import TextFieldWithTitle from '@/components/ui-component/TextFieldWithTitle';
import InputFieldWithTitle from '@/components/ui-component/InputFieldWithTitle';
import { TextField } from '@mui/material';
import AutocompleteWithTitle from '@/components/ui-component/AutocompleteWithTitle';
import { type AutocompleteRenderInputParams } from '@mui/material';
import 'react-quill/dist/quill.snow.css';
import SimpleTextInput from '@/components/ui-component/SimpleTextInput';
import { useRouter } from 'next/router';
import uploadFile from '@/hooks/uploadFile';
import { type IdeaView } from '@/components/ui-component/Idea';
import { getUserLocaleMessages } from '@/utils/messages';
import { type GetServerSidePropsContext } from 'next';
import React from 'react';
import ModalConfirmationDelete from '@/components/ui-component/ModalConfirmationDelete';
import AutocompleteWithTitleFreesolo from '@/components/ui-component/AutocompleteWithTitleFreesolo';
import { type AutocompleteInput } from '@/components/ui-component/AutocompleteWithTitle';


const UpdateIdea = ({idea} : {idea: IdeaView }) => {

  const t = useTranslations('UpdateIdea');
  const router = useRouter();

  const contributionId = router.query.id as string

  const { data: categoryData } = api.category.getAll.useQuery();
  const { data: languageData } = api.language.getAll.useQuery();
  const { data: tagData } = api.tag.getAll.useQuery();
  const { data: usersData } = api.users.getAll.useQuery();

  const dialogRef = useRef();
  const [open, setOpen] = React.useState(false);
  const [imagePath, setImagePath] = React.useState<string>('');
  const [categoryId, setCategoryId] = React.useState<string>(idea.category.id)
  const [languageId, setLanguageId] = React.useState<string>(idea.languageId)

  const [toAddTags, setToAddTags] = useState<string[]>([]);
  const [deletedTags, setDeletedTags] = useState<string[]>([]);

  const [toAddAuthors, setToAddAuthors] = useState<AutocompleteInput[]>([]);
  const [deletedAuthors, setDeletedAuthors] = useState<AutocompleteInput[]>([]);
  
  const updateIdeaMutation = api.ideas.updateWithContribution.useMutation();

  interface OptionsProps {
    value: string | null;
    text: string;
  }

  const categories: OptionsProps[] =
    categoryData?.reduce(
      (acc, item) => {
        return [...acc, { value: item.id, text: item.name }];
      },
      [{ value: null, text: t('category.description') }] as OptionsProps[]
    ) ?? [];

  const languages: OptionsProps[] =
    languageData?.reduce(
      (acc, item) => {
        return [...acc, { value: item.id, text: item.name }];
      },
      [{ value: null, text: t('language.description') }] as OptionsProps[]
    ) ?? [];

    const arrayAuthors = useMemo(() => {
      return (
        usersData?.map((option) => {
          return { id: option.id, label: option.email ?? '' };
        }) ?? [] as AutocompleteInput[]
      );
    }, [usersData]);
    
    const arrayTags = idea.tags.map((item) => { return item.name})

  const textTitle = useRef<HTMLInputElement>(null);
  const [description, setDescription] = useState(idea.description);
  const [loading, setLoading] = useState(false);
  const categoryName = useRef<HTMLSelectElement>(null);
  const languageName = useRef<HTMLSelectElement>(null);

  const [image, setImage] = useState<File[]>([]);
  const [uploadedImages, setUploadedImages] = useState<string[]>([...(idea.image ? [idea.image] : [])])
  const [attachment, setAttachment] = useState<File[]>([]);


  const [autoCompleteValueTag, setAutoCompleteValueTag] = useState<string[]>(arrayTags ?? []);
  const [autoCompleteValueAuthor, setAutoCompleteValueAuthor] = useState<AutocompleteInput[]>(arrayAuthors ?? [] as AutocompleteInput[]);

  
  const updateIdea = async (extraParams: { state: 'DRAFT' | 'PUBLISHED' | 'DELETED' }) => {
    let imageUrl = '';
    let attachmentUrls: string[] = [];
    let withImageSuccess = true
    let withAttachmentSuccess = true

    if (image && image.length > 0) {
      const uploadedFileUrl = await uploadFile(image).catch((err) => {
        console.log(err)
        withImageSuccess = false
      });
      imageUrl = (uploadedFileUrl && uploadedFileUrl.length > 0) ? uploadedFileUrl[0] ?? '' : '';
    }

    if (attachment && attachment.length > 0) {
      attachmentUrls = await uploadFile(attachment).catch((err) => {
        console.log(err)
        withAttachmentSuccess = false
      }) ?? [];
    }

    if (withImageSuccess && withAttachmentSuccess) {

      updateIdeaMutation.reset();
      setLoading(true);
      const operationsTags = {
        toDelete: deletedTags,
        toAdd: toAddTags.filter((tag) => !deletedTags.includes(tag)),
      };
      
      const operationsAuthors = {
        toDelete: deletedAuthors,
        toAdd: toAddAuthors.filter((author) => !deletedAuthors.includes(author)),
      };

      console.log("users a borrar", operationsAuthors.toDelete)
      console.log("users a agregar", operationsAuthors.toAdd)

      await updateIdeaMutation
        .mutateAsync({
          id: idea.id,
          categoryId: categoryId ?? '',
          title: textTitle.current?.value ?? idea.title,
          description: description ,
          languageId: languageId ?? '',
          tags: autoCompleteValueTag,
          authors: autoCompleteValueAuthor.map((author) => author.id),
          image: imageUrl,
          attachments: attachmentUrls,
          contributionId: contributionId,
          listToDeleteTags: operationsTags.toDelete,
          listToAddTags: operationsTags.toAdd,
          listToDeleteAuthors: operationsAuthors.toDelete.map((author) => author.id),
          listToAddAuthors: operationsAuthors.toAdd.map((author) => author.id),
          ...extraParams
        })
        .then(() => router.push(`/ideas/${idea.id}/view`))
        .catch((err) => console.log(err))
        .finally(() => setLoading(false));
    } else {
      // TOAST ERROR
      console.log({withImageSuccess, withAttachmentSuccess})
    }
  };
  const advice = (
    <p>
      {t('advice.paraph_1')}<br /><br />
      <b>{t('advice.strong')} </b> {t('advice.paraph_2')}
    </p>
  );

  const onChangeCategory = (val: string) => {
    setCategoryId(val)
  }

  const onChangeLanguage = (val: string) => {
    setLanguageId(val)
  }

 
  const deleteTag = useCallback((val: string) => {
    setDeletedTags((prev) => [...prev, val]);
    setAutoCompleteValueTag((autoCompleteValueTag) => autoCompleteValueTag.filter((filtterTag) => val !== filtterTag))
  }, [])

  const addTag = useCallback((val: string | string[]) => {
    const newTags = !Array.isArray(val) ? [val] : val
    setToAddTags(newTags)
    setAutoCompleteValueTag(newTags);
  }, [])
  
  const deleteAuthor = useCallback((val: AutocompleteInput) => {
    setDeletedAuthors((prev) => [...prev, val]);
    setAutoCompleteValueAuthor((autoCompleteValueTag) => autoCompleteValueTag.filter((filtterAuthors) => val.id !== filtterAuthors.id))
  }, [])

  const addAuthor = useCallback((val: AutocompleteInput | AutocompleteInput[]) => {
    const newAuthor = !Array.isArray(val) ? [val] : val
    setToAddAuthors(newAuthor)
    setAutoCompleteValueAuthor(newAuthor);
  }, [])

  
  const onImageUpload = (e: BaseSyntheticEvent) => {
    const value = e.target.files as FileList;

    if (!value) return;

    const fileList = Array.from(value);
    setImage(fileList);
    // Display the new and old images
    const urlPromises = fileList.map((file) => {
      return new Promise((res) => {
        const reader = new FileReader()
        reader.readAsDataURL(file)
        reader.onload = () => {
          res(reader?.result)
        }
      })
    })
    Promise.all(urlPromises).then((value) => {
      setUploadedImages((prev) => {
        return [...prev, ...value as  string[]]
       })
    }).catch((err) => console.log(err))
  };

  const removeImgCallback = (imagePath: string) => {
    setOpen(true)
    setImagePath(imagePath)
  }

  const onAttachmentUpload = (e: BaseSyntheticEvent) => {
    const value = e.target.files as FileList;

    if (!value) return;

    const fileList = Array.from(value);
    setAttachment(fileList);
  };

  const handleClose = () => {
      setOpen(false);
  }

  const deleteImage = () => {
      setUploadedImages((prev) => {
        return prev.filter((it) => it !== imagePath)
      })
      setOpen(false);
  }

  return (
    <>
      <ModalConfirmationDelete
        ref={dialogRef}
        open={open}
        closeModal={handleClose}
        onConfirm={deleteImage}
        messageDialog={t('modalDelete.messageDialog')}
        textButton={t('modalDelete.textButton')}
      />
      <div className=" bg-white px-5 py-2 mt-5 pb-10 shadow shadow-gray-400">
        <InputText
          label={t('title.title')}
          required={true}
          id="update-idea-title"
          ref={textTitle}
          className="rounded-md border-2 px-4 py-2 focus:outline-none"
          type="search"
          placeholder={t('title.description')}
          subtitle={t('title.subtitle')}
          defaultValue={idea.title}
        />
        <SimpleTextInput
          label={t('body.title')}
          required={true}
          theme="snow"
          changeText={(txt) => setDescription(txt)}
          textValue={idea.description}
          id="update-idea-description"
          placeholder={t('body.description')}
          selectorContainer={t('body.description')}
          subtitle={t('body.subtitle')}

        />
        <InputFieldWithTitle        
          label={t('addImage.title')}
          required={false}
          id="input-file-image-idea"
          subtitle={t('addImage.subtitle')}
          type={'file'}
          onChange={onImageUpload}
          inputProps={{multiple: false, accept:["image/*"]}}
          images={uploadedImages}
          removeImgCallback={removeImgCallback}
        />
        <Select
          label={t('category.title')}
          required={true}
          ref={categoryName}
          className="rounded-md border-2 px-4 py-2 focus:outline-none"
          id="Category-select"
          options={categories}
          onChange={onChangeCategory}
          subtitle={t('category.subtitle')}
          value={categoryId}
        />
        <Select
          label={t('language.title')}
          required={true}
          ref={languageName}
          className="rounded-md border-2 px-4 py-2 focus:outline-none "
          id="Category-select"
          options={languages}
          onChange={onChangeLanguage}
          containerClassName="border-b"
          subtitle={t('language.subtitle')}
          value={languageId}
        />
        <AutocompleteWithTitleFreesolo
          label={t('tags.title')}
          required={false}
          id="tags-of-ideas"
          value={autoCompleteValueTag}
          onChange={(event: SyntheticEvent, value: string | string[] | null) => {
            addTag(value ?? [])
          }}
          onDelete={deleteTag}
          multiple={true}
          options={tagData?.map((option) => option.name) ?? []}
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
          defaultValue=''
          inputProps={{multiple:true, accept: ["application/pdf", "application/vnd.ms-excel", "application/msword", "application/vnd.ms-powerpoint", "application/zip", "application/x-7z-compressed"]}}
        />

        <div className="mb-2 border-b">
          <AutocompleteWithTitle
            label={t('users.title')}
            id="authors-of-ideas"
            value={autoCompleteValueAuthor}
            onChange={(event: SyntheticEvent, value: AutocompleteInput | AutocompleteInput[] | null) => {
              addAuthor(value ?? [])
            }}
            multiple={true}
            onDelete={deleteAuthor}
            options={arrayAuthors}
            renderInput={(params: AutocompleteRenderInputParams) => <TextField {...params} label={t('users.description')} />}
            containerClassName=""
            subtitle={t('users.subtitle')}
            advice={advice}
          />
        </div>
        <div className="flex flex-1 flex-row items-end">
          <div className="flex flex-1 flex-col items-end">
            <Button
              classButton="w-56 text-white"
              disabled={loading}
              label={t('send_idea')}
              onClick={() => {updateIdea({ state: 'PUBLISHED' }).catch((err) => console.log(err))}}
            />
          </div>
        </div>
      </div>
      {loading && (
        <div className="fixed top-0 left-0 z-50 h-full w-full backdrop-brightness-50">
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

UpdateIdea.getLayout = function getLayout(page: ReactElement) {
  return <Layout>{page}</Layout>;
};

UpdateIdea.messages = ['UpdateIdea', ...Layout.messages];

export default UpdateIdea;

export async function getServerSideProps(context: GetServerSidePropsContext) {
  const messages = await getUserLocaleMessages(context, UpdateIdea.messages);

  return {
    props: {
      messages
    }
  };
}
