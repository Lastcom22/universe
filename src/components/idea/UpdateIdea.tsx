/* eslint-disable @typescript-eslint/no-unsafe-member-access */
import { useRef, useState, useCallback, type SyntheticEvent, type BaseSyntheticEvent, useMemo, useEffect } from 'react';
import { useTranslations } from 'next-intl';
import { api } from '@/utils/api';
import SelectWithTitle, { type SelectInput } from '@/components/ui-component/SelectWithTitle';
import Button from '@/components/ui-component/Button';
import TextFieldWithTitle from '@/components/ui-component/TextFieldWithTitle';
import InputFieldWithTitle from '@/components/ui-component/InputFieldWithTitle';
import { Autocomplete, Checkbox, FormControlLabel, TextField } from '@mui/material';
import AutocompleteWithTitle from '@/components/ui-component/AutocompleteWithTitle';
import { type AutocompleteRenderInputParams } from '@mui/material';
import 'react-quill/dist/quill.snow.css';
import { useRouter } from 'next/router';
import { type IdeaView } from '@/components/ui-component/Idea';
import React from 'react';
import ModalConfirmationDelete from '@/components/ui-component/ModalConfirmationDelete';
import AutocompleteWithTitleFreesolo from '@/components/ui-component/AutocompleteWithTitleFreesolo';
import { type AutocompleteInput } from '@/components/ui-component/AutocompleteWithTitle';
import { faFileLines } from '@fortawesome/free-solid-svg-icons';
import LoadingCircle from '@/components/ui-component/LoadingCircle';
import withSnackbar, { type WithSnackbarProps } from '@/hoc/withSnackbar';
import withUploadFile, { type WithUploadFileProps } from '@/hof/withUploadFile';
import { FILETYPES_DOC } from '@/utils/config';
import { ExtraFieldType, IdeaState } from '@prisma/client';
import NotAuthorized from '@/components/ui-component/NotAuthorized';
import withPermission, { type WithPermissionProps } from '@/hof/withPermission';
import { type IdeaLanguageInputInfo } from './IdeaUtils';
import UpdateIdeaInfo from './UpdateIdeaInfo';
import InputText from '../ui-component/InputText';

interface ExtraFields {
  ideaExtraFieldId: string,
  value: string,
  type: ExtraFieldType,
  ideaId: string,
  id: string
}

const UpdateIdea = ({
  idea,
  fromContribution,
  toggleToast,
  uploadFn,
  checkPermission
}: { idea: IdeaView, fromContribution: boolean } & WithSnackbarProps & WithUploadFileProps & WithPermissionProps) => {
  const t = useTranslations('UpdateIdea');
  const router = useRouter();

  const contributionId = router.query.id as string;

  const { data: categoryData } = api.category.getAll.useQuery();
  const { data: languageData } = api.language.getAll.useQuery();
  const { data: tagData } = api.tag.getAll.useQuery();
  const { data: usersData } = api.users.getAll.useQuery();
  const { data: valuesExtraFromIdeas } = api.valueExtraField.getFromIdea.useQuery({ ideaId: idea.id })
  const { data: ideaExtraFelds } = api.ideaExtraField.getAll.useQuery();

  const [extraField, setExtraField] = useState<ExtraFields[]>([]);

  const dialogRef = useRef();
  const [open, setOpen] = React.useState(false);
  const [imagePath, setImagePath] = React.useState<string>('');
  const [categoryId, setCategoryId] = React.useState<string>(idea.category.id);
  const [languageId, setLanguageId] = React.useState<string>(idea.languageId);

  const [toAddTags, setToAddTags] = useState<string[]>([]);
  const [deletedTags, setDeletedTags] = useState<string[]>([]);

  const [toAddAuthors, setToAddAuthors] = useState<AutocompleteInput[]>([]);
  const [deletedAuthors, setDeletedAuthors] = useState<AutocompleteInput[]>([]);

  const updateIdeaMutation = api.ideas.updateWithContribution.useMutation();
  const editFieldMutation = api.valueExtraField.editForIdea.useMutation();


  useEffect(() => {
    if (valuesExtraFromIdeas) {
      setExtraField(valuesExtraFromIdeas?.map((val) => { return { ideaExtraFieldId: val.ideaExtraFieldId, id: val.id, ideaId: val.ideaId , value: val.value, type: ideaExtraFelds?.find((item) => item.id === val.ideaExtraFieldId)?.type } as ExtraFields }))
    }
  }, [valuesExtraFromIdeas, ideaExtraFelds])

  const categories: SelectInput[] =
    categoryData?.reduce((acc, item) => {
      return [...acc, { value: item.id, text: item.name }];
    }, [] as SelectInput[]) ?? [];

  const languages: SelectInput[] =
    languageData?.reduce((acc, item) => {
      return [...acc, { value: item.id, text: item.name }];
    }, [] as SelectInput[]) ?? [];

  const arrayAuthors = useMemo(() => {
    return (
      usersData?.[0].map((option) => {
        return { id: option.id, label: option.email ?? '' };
      }) ?? ([] as AutocompleteInput[])
    );
  }, [usersData]);

  const arrayTags = idea.tags.map((item) => {
    return item.name;
  });

  const [languageInputs, setLanguageInputs] = useState<IdeaLanguageInputInfo[]>(idea.ideaInfo.map(info => { return { languageId: info.languageId, info: { title: info.title, description: info.description } } }));

  const [loading, setLoading] = useState(false);
  const categoryName = useRef<HTMLSelectElement>(null);
  const languageName = useRef<HTMLSelectElement>(null);

  const [image, setImage] = useState<File[]>([]);
  const [uploadedImages, setUploadedImages] = useState<string[]>([...(idea.image ? [idea.image] : [])]);
  const [attachment, setAttachment] = useState<File[]>([]);

  const [autoCompleteValueTag, setAutoCompleteValueTag] = useState<string[]>(arrayTags ?? []);
  const [autoCompleteValueAuthor, setAutoCompleteValueAuthor] = useState<AutocompleteInput[]>(arrayAuthors ?? ([] as AutocompleteInput[]));

  function manageLanguageInputs(langId: string, title?: string, description?: string) {
    const langInput = languageInputs.find((lang) => lang.languageId === langId);

    if (!langInput) {
      const input = [...languageInputs, { languageId: langId, info: { title: title, description: description } }];
      setLanguageInputs(input);
    } else {
      const newLangInput = {
        languageId: langInput.languageId,
        info: { title: title || langInput.info.title, description: description || langInput.info.description }
      };
      const inputClean = languageInputs.filter((lang) => lang.languageId !== langId);
      const input = [...inputClean, newLangInput];
      setLanguageInputs(input);
    }
  }

  const updateIdea = async (extraParams: { state: 'PUBLISHED' | 'DRAFT' }) => {
    let imageUrl = '';
    let attachmentUrls: string[] = [];
    let withImageSuccess = true;
    let withAttachmentSuccess = true;

    if (image && image.length > 0) {
      imageUrl =
        (
          await uploadFn(image, () => {
            withImageSuccess = false;
            toggleToast(t('upload_image_error'));
          })
        )[0] ?? '';
    }

    if (attachment && attachment.length > 0) {
      attachmentUrls = await uploadFn(image, () => {
        withAttachmentSuccess = false;
        toggleToast(t('upload_attachments_error'));
      });
    }

    if (withImageSuccess && withAttachmentSuccess) {
      updateIdeaMutation.reset();
      setLoading(true);
      const operationsTags = {
        toDelete: deletedTags,
        toAdd: toAddTags.filter((tag) => !deletedTags.includes(tag))
      };

      const operationsAuthors = {
        toDelete: deletedAuthors,
        toAdd: toAddAuthors.filter((author) => !deletedAuthors.includes(author))
      };
      
      await updateIdeaMutation
        .mutateAsync({
          id: idea.id,
          categoryId: categoryId ?? '',
          languagesInfo: languageInputs,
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
          fromContribution: fromContribution,
          ...extraParams,
        })
        .then(() => editField())
        .then(() => router.push(`/ideas/${idea.id}/view`))
        .catch((err) => console.log(err))
        .finally(() => setLoading(false));
    }
  };

  const editField = async () => {
    await editFieldMutation.mutateAsync(
      extraField.map((extra) => {
        return {
          id: extra.id,
          ideaExtraFieldId: extra.ideaExtraFieldId,
          ideaId: extra.ideaId,
          value: extra.type === ExtraFieldType.STRING ? extra.value : extra.value.toString()
        }
      })
    )
  };

  const advice = (
    <p>
      {t('advice.paraph_1')}
      <br />
      <br />
      <b>{t('advice.strong')} </b> {t('advice.paraph_2')}
    </p>
  );

  const onChangeCategory = (val: string) => {
    setCategoryId(val);
  };

  const onChangeLanguage = (val: string) => {
    setLanguageId(val);
  };

  const deleteTag = useCallback((val: string) => {
    setDeletedTags((prev) => [...prev, val]);
    setAutoCompleteValueTag((autoCompleteValue) => autoCompleteValue.filter((filterTag) => val !== filterTag));
  }, []);

  const addTag = useCallback((val: string | string[]) => {
    const newTags = !Array.isArray(val) ? [val] : val;
    setToAddTags(newTags);
    setAutoCompleteValueTag(newTags);
  }, []);

  const deleteAuthor = useCallback((val: AutocompleteInput) => {
    setDeletedAuthors((prev) => [...prev, val]);
    setAutoCompleteValueAuthor((autoCompleteValue) => autoCompleteValue.filter((filterAuthors) => val.id !== filterAuthors.id));
  }, []);

  const addAuthor = useCallback((val: AutocompleteInput | AutocompleteInput[]) => {
    const newAuthor = !Array.isArray(val) ? [val] : val;
    setToAddAuthors(newAuthor);
    setAutoCompleteValueAuthor(newAuthor);
  }, []);

  const onImageUpload = (e: BaseSyntheticEvent) => {
    const value = e.target.files as FileList;

    if (!value) return;

    const fileList = Array.from(value);
    setImage(fileList);
    // Display the new and old images
    const urlPromises = fileList.map((file) => {
      return new Promise((res) => {
        const reader = new FileReader();
        reader.readAsDataURL(file);
        reader.onload = () => {
          res(reader?.result);
        };
      });
    });
    Promise.all(urlPromises)
      .then((value) => {
        setUploadedImages((prev) => {
          return [...prev, ...(value as string[])];
        });
      })
      .catch((err) => console.log(err));
  };


  const removeImgCallback = (imagePath: string) => {
    setOpen(true);
    setImagePath(imagePath);
  };

  const onAttachmentUpload = (e: BaseSyntheticEvent) => {
    const value = e.target.files as FileList;

    if (!value) return;

    const fileList = Array.from(value);
    setAttachment(fileList);
  };

  const handleClose = () => {
    setOpen(false);
  };

  const deleteImage = () => {
    setUploadedImages((prev) => {
      return prev.filter((it) => it !== imagePath);
    });
    setOpen(false);
  };

  const isAllowed = checkPermission('update_idea');

  return (
    <>
      {!isAllowed && <NotAuthorized />}
      {isAllowed && (
        <>
          <ModalConfirmationDelete
            ref={dialogRef}
            open={open}
            closeModal={handleClose}
            onConfirm={deleteImage}
            messageDialog={t('modalDelete.messageDialog')}
            textButton={t('modalDelete.textButton')}
          />
          <div className=" mt-5 bg-white px-5 py-2 pb-10 shadow shadow-gray-400">
            {languageData?.map((lang) => {
              return (
                <div key={`${lang.id}`}>
                  <UpdateIdeaInfo
                    language={lang}
                    manageValues={manageLanguageInputs}
                    languageInfo={languageInputs.find(x => x.languageId === lang.id)}
                  />
                </div>
              );
            })}
            <InputFieldWithTitle
              title={t('addImage.title')}
              required={false}
              id="input-file-image-idea"
              subtitle={t('addImage.subtitle')}
              type={'file'}
              onChange={onImageUpload}
              inputProps={{ multiple: false, accept: ['image/*'] }}
              images={uploadedImages}
              removeImgCallback={removeImgCallback}
            />
            <SelectWithTitle
              title={t('category.title')}
              label={t('category.description')}
              required={true}
              ref={categoryName}
              className="rounded-md border-2 px-4 focus:outline-none"
              id="Category-select"
              options={categories}
              onChange={onChangeCategory}
              subtitle={t('category.subtitle')}
              value={categoryId}
            />
            <SelectWithTitle
              title={t('language.title')}
              label={t('language.description')}
              required={true}
              ref={languageName}
              className="rounded-md border-2 px-4 focus:outline-none "
              id="Category-select"
              options={languages}
              onChange={onChangeLanguage}
              containerClassName="border-b"
              subtitle={t('language.subtitle')}
              value={languageId}
            />
            <AutocompleteWithTitleFreesolo
              title={t('tags.title')}
              required={false}
              id="tags-of-ideas"
              value={autoCompleteValueTag}
              onChange={(event: SyntheticEvent, value: string | string[] | null) => {
                addTag(value ?? []);
              }}
              onDelete={deleteTag}
              multiple={true}
              options={tagData?.map((option) => option.name) ?? []}
              renderInput={(params: AutocompleteRenderInputParams) => <TextField {...params} label={t('tags.description')} />}
              subtitle={t('tags.subtitle')}
            />
            <TextFieldWithTitle
              title={t('addAttachment.title')}
              required={false}
              id="input-file-attachment-idea"
              subtitle={t('addAttachment.subtitle')}
              type={'file'}
              onChange={onAttachmentUpload}
              defaultValue=""
              inputProps={{ multiple: true, accept: FILETYPES_DOC }}
            />

            <div className="mb-2 border-b">
              {ideaExtraFelds?.map((extra) => {
                if (extra.type === ExtraFieldType.STRING || extra.type === ExtraFieldType.NUMBER) {
                  return <InputText 
                  key={`extraField-${extra.id}`}
                  type={extra.type === ExtraFieldType.STRING ? "search" : "number"} 
                  title={extra.title} 
                  required={extra.required} 
                  onChange={(val) => setExtraField((prev) => [...prev.filter(it => it.ideaExtraFieldId !== extra.id), { ideaExtraFieldId: extra.id, id: valuesExtraFromIdeas?.find((item) => item.ideaExtraFieldId === extra.id)?.id, ideaId: idea.id, value: val as string, type: extra.type === ExtraFieldType.STRING ? ExtraFieldType.STRING : ExtraFieldType.NUMBER }] as ExtraFields[])} 
                  id={`extra-field-${extra.id}`} 
                  placeholder={extra.placeholder ?? ''} 
                  value={extraField.find((it) => it.ideaExtraFieldId === extra.id)?.value} />
                }
                if (extra.type === ExtraFieldType.BOOLEAN) {
                  return <FormControlLabel key={`extraField-${extra.id}`} control={<Checkbox onChange={(_, checked) => setExtraField((prev) => [...prev.filter((it) => it.ideaExtraFieldId !== extra.id), { ideaExtraFieldId: extra.id, id: valuesExtraFromIdeas?.find((item) => item.ideaExtraFieldId === extra.id)?.id, ideaId: idea.id, value: checked ? "true" : "false", type: ExtraFieldType.BOOLEAN }] as ExtraFields[])} value={extraField.find((it) => it.ideaExtraFieldId === extra.id)?.value === "true"} />} label={extra.title} />
                }
                if (extra.type === ExtraFieldType.AUTOCOMPLETE) {
                  return <Autocomplete
                  key={`extraField-${extra.id}`}
                  renderInput={(params: AutocompleteRenderInputParams) => <TextField {...params} label="options" />} 
                  options={extra.options?.split(",").map((it) => it.trim()) ?? []} 
                  title={extra.title} 
                  onChange={(event: SyntheticEvent, value: string | null) => setExtraField((prev) => [...prev.filter(it => it.ideaExtraFieldId !== extra.id), { ideaExtraFieldId: extra.id, ideaId: idea.id, id: valuesExtraFromIdeas?.find((item) => item.userExtraFieldId === extra.id)?.id ?? '', value: value ?? '', type: ExtraFieldType.AUTOCOMPLETE }])} 
                  id={`extra-field-${extra.id}`} 
                  placeholder={extra.placeholder ?? ''} 
                  value={extraField.find((it) => it.ideaExtraFieldId === extra.id)?.value} />
                }
              })}
            </div>

            <div className="mb-2 border-b">
              <AutocompleteWithTitle
                title={t('users.title')}
                id="authors-of-ideas"
                value={autoCompleteValueAuthor}
                onChange={(event: SyntheticEvent, value: AutocompleteInput | AutocompleteInput[] | null) => {
                  addAuthor(value ?? []);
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
                  updateIdea({ state: IdeaState.DRAFT }).catch((err) => console.log(err));
                }}
              />

              <div className="flex flex-1 flex-col items-end">
                <Button
                  classButton="w-56 text-white"
                  disabled={loading}
                  label={t('send_idea')}
                  onClick={() => {
                    updateIdea({ state: IdeaState.PUBLISHED }).catch((err) => console.log(err));
                  }}
                />
              </div>
            </div>
          </div>
          {loading && <LoadingCircle />}
        </>
      )}
    </>
  );
};

export default withSnackbar(withUploadFile(withPermission(UpdateIdea)));
