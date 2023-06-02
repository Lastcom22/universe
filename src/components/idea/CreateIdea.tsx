/* eslint-disable @typescript-eslint/no-unsafe-member-access */
import { useState, type SyntheticEvent, type BaseSyntheticEvent, useMemo } from 'react';
import { useTranslations } from 'next-intl';
import { api } from '@/utils/api';
import SelectWithTitle from '@/components/ui-component/SelectWithTitle';
import Button from '@/components/ui-component/Button';
import TextFieldWithTitle from '@/components/ui-component/TextFieldWithTitle';
import { Autocomplete, Checkbox, FormControlLabel, TextField } from '@mui/material';
import AutocompleteWithTitle from '@/components/ui-component/AutocompleteWithTitle';
import { type AutocompleteRenderInputParams } from '@mui/material';
import { faFileLines } from '@fortawesome/free-solid-svg-icons';
import 'react-quill/dist/quill.snow.css';
import { useRouter } from 'next/router';
import { type SelectInput } from '@/components/ui-component/SelectWithTitle';
import { type AutocompleteInput } from '@/components/ui-component/AutocompleteWithTitle';
import AutocompleteWithTitleFreesolo from '@/components/ui-component/AutocompleteWithTitleFreesolo';
import { FILETYPES_DOC } from '@/utils/config';
import LoadingCircle from '@/components/ui-component/LoadingCircle';
import withSnackbar, { type WithSnackbarProps } from '@/hoc/withSnackbar';
import withUploadFile, { type WithUploadFileProps } from '@/hof/withUploadFile';
import withPermission, { type WithPermissionProps } from '@/hof/withPermission';
import { ExtraFieldType, IdeaState } from '@prisma/client';
import NotAuthorized from '@/components/ui-component/NotAuthorized';
import CreateIdeaInfo from './CreateIdeaInfo';
import { type IdeaLanguageInputInfo } from './IdeaUtils';
import InputText from '../ui-component/InputText';

interface extraFieldsCreate {
  ideaExtraFieldId: string,
  value: string,
  type: ExtraFieldType
}

const CreateIdea = ({ toggleToast, uploadFn, checkPermission }: WithSnackbarProps & WithUploadFileProps & WithPermissionProps) => {
  const t = useTranslations('CreateIdea');
  const router = useRouter();

  const roomId = router.query.roomId as string;

  const { data: categoryData } = api.category.getAll.useQuery();
  const { data: languageData } = api.language.getAll.useQuery();
  const { data: tagData } = api.tag.getAll.useQuery();
  const { data: usersData } = api.users.getAll.useQuery();
  const { data: ideaExtraFelds } = api.ideaExtraField.getAll.useQuery();

  const createIdeaMutation = api.ideas.create.useMutation();
  const createFieldMutation = api.valueExtraField.createForIdea.useMutation();

  const [languageInputs, setLanguageInputs] = useState<IdeaLanguageInputInfo[]>([]);

  const [loading, setLoading] = useState(false);

  const [category, setCategory] = useState<string>('');
  const [language, setLanguage] = useState<string>('');

  const [extraField, setExtraField] = useState<extraFieldsCreate[]>([]);

  const [image, setImage] = useState<File[]>([]);
  const [attachment, setAttachment] = useState<File[]>([]);

  const [autoCompleteValueTag, setAutoCompleteValueTag] = useState<string[]>([]);
  const [autoCompleteValueAuthor, setAutoCompleteValueAuthor] = useState<AutocompleteInput[]>([]);

  //Transform array of categories into an array of {value: string, text: string} since it is what select needs to work properly
  const categories: SelectInput[] = useMemo(() => {
    return (
      categoryData?.reduce((acc: SelectInput[], item) => {
        return [...acc, { value: item.id, text: item.name }];
      }, [] as SelectInput[]) ?? []
    );
  }, [categoryData]);

  //Transform array of languages into an array of {value: string, text: string} since it is what select needs to work properly
  const languages: SelectInput[] = useMemo(() => {
    return (
      languageData?.reduce((acc, item) => {
        return [...acc, { value: item.id, text: item.name }];
      }, [] as SelectInput[]) ?? []
    );
  }, [languageData]);

  const optionsTags = useMemo(() => {
    return tagData?.map((option) => option.name) ?? [];
  }, [tagData]);

  const optionsAuthors = useMemo(() => {
    return (
      usersData?.[0].map((option) => {
        return { id: option.id, label: option.email ?? '' };
      }) ?? []
    );
  }, [usersData]);
  
  function manageLanguageInputs({ langId, title, description }: { langId: string; title?: string; description?: string }) {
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

  const createIdea = async (extraParams: { state: 'DRAFT' | 'PUBLISHED' | 'DELETED' }) => {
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
      createIdeaMutation.reset();
      setLoading(true);
      await createIdeaMutation
        .mutateAsync({
          categoryId: category,
          languagesInfo: languageInputs,
          languageId: language,
          tags: autoCompleteValueTag,
          authors: autoCompleteValueAuthor.map((x) => x.id),
          image: imageUrl,
          roomId: roomId,
          attachments: attachmentUrls,
          ...extraParams
        })
        .then((idea) => {
          createFields(idea.id).catch((err) => console.log(err))
          return idea
        })
        .then((idea) => router.push(`/ideas/${idea.id}/view`).catch((err) => console.log(err))
        .catch((err) => console.log(err))
        .finally(() => setLoading(false));
    }
  };

  const createFields = async (ideaId: string) => {
    await createFieldMutation.mutateAsync({
      lista: extraField.map((field) => {
        return {
          ideaExtraFieldId: field.ideaExtraFieldId,
          ideaId: ideaId,
          value: field.type === ExtraFieldType.NUMBER ? field.value.toString() ?? '' : field.value ?? ''
        }
      })
    })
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

  const isAllowed = checkPermission('create_idea');

  return (
    <>
      {!isAllowed && <NotAuthorized />}
      {isAllowed && (
        <>
          <div className="w-4/6 bg-white px-5 pb-10 pt-10 shadow shadow-gray-400">
            {languageData?.map((lang) => {
              return (
                <div key={`${lang.id}`}>
                  <CreateIdeaInfo language={lang} manageValues={manageLanguageInputs} />
                </div>
              );
            })}
            <TextFieldWithTitle
              title={t('addImage.title')}
              required={false}
              id="input-file-image-idea"
              subtitle={t('addImage.subtitle')}
              type={'file'}
              onChange={onImageUpload}
              inputProps={{ multiple: false, accept: ['image/*'] }}
            />

            <SelectWithTitle
              title={t('category.title')}
              label={t('category.description')}
              required={true}
              onChange={(val) => setCategory(val)}
              className="rounded-md border-2 px-4 focus:outline-none"
              id="Category-select"
              options={categories}
              subtitle={t('category.subtitle')}
            />
            <SelectWithTitle
              title={t('language.title')}
              label={t('language.description')}
              required={true}
              onChange={(val) => setLanguage(val)}
              className="rounded-md border-2 px-4 focus:outline-none "
              id="language-select"
              options={languages}
              containerClassName="border-b"
              subtitle={t('language.subtitle')}
            />
            <AutocompleteWithTitleFreesolo
              title={t('tags.title')}
              required={false}
              id="tags-of-ideas"
              value={autoCompleteValueTag}
              onChange={(event: SyntheticEvent, value: string | string[] | null) => {
                setAutoCompleteValueTag(value as string[]);
              }}
              multiple={true}
              options={optionsTags}
              renderInput={(params: AutocompleteRenderInputParams) => <TextField {...params} title={t('tags.description')} />}
              subtitle={t('tags.subtitle')}
            />

            <TextFieldWithTitle
              title={t('addAttachment.title')}
              required={false}
              id="input-file-attachment-idea"
              subtitle={t('addAttachment.subtitle')}
              type={'file'}
              onChange={onAttachmentUpload}
              inputProps={{
                multiple: true,
                accept: FILETYPES_DOC
              }}
            />
            <div className="mb-2 border-b">
              {ideaExtraFelds?.map((extra) => {
                if (extra.type === ExtraFieldType.STRING || extra.type === ExtraFieldType.NUMBER) {
                  return <InputText key={`extraField-${extra.id}`} type={extra.type === ExtraFieldType.STRING ? "search" : "number"} title={extra.title} required={extra.required} onChange={(val) => setExtraField((prev) => [...prev.filter(it => it.ideaExtraFieldId !== extra.id), { ideaExtraFieldId: extra.id, value: val as string, type: extra.type === ExtraFieldType.STRING ? ExtraFieldType.STRING : ExtraFieldType.NUMBER }])} id={`extra-field-${extra.id}`} placeholder={extra.placeholder ?? ''} value={extraField.find((it) => it.ideaExtraFieldId === extra.id)?.value} />
                }
                if (extra.type === ExtraFieldType.BOOLEAN) {
                  return <FormControlLabel key={`extraField-${extra.id}`} control={<Checkbox onChange={(_, checked) => setExtraField((prev) => [...prev.filter((it) => it.ideaExtraFieldId !== extra.id), { ideaExtraFieldId: extra.id, value: checked ? "true" : "false", type: ExtraFieldType.BOOLEAN }])} value={extraField.find((it) => it.ideaExtraFieldId === extra.id)?.value === "true"} />} label={extra.title} />
                }
                if (extra.type === ExtraFieldType.AUTOCOMPLETE) {
                  return <Autocomplete
                  key={`extraField-${extra.id}`}
                  renderInput={(params: AutocompleteRenderInputParams) => <TextField {...params} label="options" />} 
                  options={extra.options?.split(",").map((it) => it.trim()) ?? []} 
                  title={extra.title} 
                  onChange={(event: SyntheticEvent, value: string | null) => setExtraField((prev) => [...prev.filter(it => it.ideaExtraFieldId !== extra.id), { ideaExtraFieldId: extra.id, value: value ?? '', type: ExtraFieldType.AUTOCOMPLETE }])} 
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
                  createIdea({ state: IdeaState.DRAFT }).catch((err) => console.log(err));
                }}
              />

              <div className="flex flex-1 flex-col items-end">
                <Button
                  classButton="w-56 text-white"
                  disabled={loading}
                  label={t('send_idea')}
                  onClick={() => {
                    createIdea({ state: IdeaState.PUBLISHED }).catch((err) => console.log(err))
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

export default withSnackbar(withUploadFile(withPermission(CreateIdea)));
