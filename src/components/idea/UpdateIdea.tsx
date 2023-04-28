/* eslint-disable @typescript-eslint/no-unsafe-member-access */
import { useRef, useState, useCallback, type SyntheticEvent, type BaseSyntheticEvent, useMemo} from 'react';
import { useTranslations } from 'next-intl';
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
import { type IdeaView } from '@/components/ui-component/Idea';
import React from 'react';
import ModalConfirmationDelete from '@/components/ui-component/ModalConfirmationDelete';
import AutocompleteWithTitleFreesolo from '@/components/ui-component/AutocompleteWithTitleFreesolo';
import { type AutocompleteInput } from '@/components/ui-component/AutocompleteWithTitle';
import { faFileLines } from '@fortawesome/free-solid-svg-icons';
import LoadingCircle from '@/components/ui-component/LoadingCircle';
import withSnackbar, {type WithSnackbarProps} from '@/hoc/withSnackbar';
import withUploadFile, {type WithUploadFileProps} from '@/hof/withUploadFile';

const UpdateIdea = ({idea, toggleToast, uploadFn} : {idea: IdeaView } & WithSnackbarProps & WithUploadFileProps) => { 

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

  
  const updateIdea = async (extraParams: { state: 'PUBLISHED' | 'DRAFT' }) => {
    let imageUrl = '';
    let attachmentUrls: string[] = [];
    let withImageSuccess = true
    let withAttachmentSuccess = true


    if (image && image.length > 0) {
        imageUrl = (await uploadFn(image, () => {
          withImageSuccess = false;
          toggleToast(t('upload_image_error'))
        }))[0] ?? ''
    }


    if (attachment && attachment.length > 0) {
        attachmentUrls = (await uploadFn(image, () => {
          withAttachmentSuccess = false;
          toggleToast(t('upload_attachments_error'))
        }))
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
          <Button
            classButton="bg-white text-stone-950"
            iconLeft={faFileLines}
            label={t('save_draft')}
            onClick={() => {
              updateIdea({ state: 'DRAFT' }).catch((err) => console.log(err));
            }}
          />

          <div className="flex flex-1 flex-col items-end">
            <Button
              classButton="w-56 text-white"
              disabled={loading}
              label={t('send_idea')}
              onClick={() => {
                updateIdea({ state: 'PUBLISHED' }).catch((err) => console.log(err));
              }}
            />
          </div>
        </div>
      </div>
      {loading && <LoadingCircle/>}
    </>
  );
};

export default withSnackbar(withUploadFile(UpdateIdea))