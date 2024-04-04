/* eslint-disable @typescript-eslint/no-non-null-assertion */
/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
import { useState, type SyntheticEvent, type BaseSyntheticEvent, useMemo, useEffect, useCallback } from 'react';
import { useTranslations } from 'next-intl';
import { api } from '@/utils/api';
import SelectWithTitle from '@/components/ui-component/SelectWithTitle';
import Button from '@/components/ui-component/Button';
import TextFieldWithTitle from '@/components/ui-component/TextFieldWithTitle';
import { TextField } from '@mui/material';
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
import { ExtraFieldType, IdeaState, type IdeaType } from '@prisma/client';
import NotAuthorized from '@/components/ui-component/NotAuthorized';
import IdeaInfo, { type IdeaLanguageInputInfo } from './IdeaInfo';
import ExtraFieldDisplay from '../ui-component/ExtraFieldDisplay';
import withNotification, { type WithNotificationProps } from '@/hof/withNotification';
import withLanguage, { type WithLanguageProps } from '@/hof/withLanguage';
import { type IconProp } from '@fortawesome/fontawesome-svg-core';
import FlashMessage from '@/utils/flash-messages/messages';
import InputCategory from '../ui-component/CategoryIdea/InputCategory';
import { type EdgeConfig } from '@/types/edge_config';
import { env } from '@/env.mjs';
import InputTypeIdea from '../ui-component/InputTypeIdea/TypeIdea';

interface ExtraFieldsCreate {
  ideaExtraFieldId: string;
  value: string;
  type: ExtraFieldType;
}

type attachment = {
  path: string;
  name: string;
  size: string;
  type: string;
};

const CreateIdea = ({
  contestId,
  setting,
  toggleToast,
  uploadFn,
  checkPermission,
  sendNotifications,
  getLanguageId
}: { contestId?: string; setting: EdgeConfig } & WithSnackbarProps &
  WithUploadFileProps &
  WithPermissionProps &
  WithNotificationProps &
  WithLanguageProps) => {
  const t = useTranslations('CreateIdea');
  const router = useRouter();
  const languageId = getLanguageId();

  const roomId = router.query.roomId as string;
  const { data: room } = roomId ? api.room.get.useQuery({ id: roomId }) : { data: null };
  const { data: categoryData } = api.category.getAll.useQuery({ idContest: contestId, idRoom: roomId });
  const { data: languageData } = api.language.getAll.useQuery();
  const { data: tagData } = api.tagToIdea.getAll.useQuery();
  const { data: usersData } = api.users.getAll.useQuery();
  const { data: ideaExtraFields } = api.ideaExtraField.getAll.useQuery();

  //settings
  const readioButtons = setting.settings.categories_as_radio_buttons === 'true';
  const isRepsol = env.NEXT_PUBLIC_CONFIG_CLIENT === 'universe_repsol';

  const createIdeaMutation = api.ideas.create.useMutation();

  const [languageInputs, setLanguageInputs] = useState<IdeaLanguageInputInfo[]>([]);

  const [loading, setLoading] = useState(false);

  const [type, setType] = useState<IdeaType>('IDEA');

  const [openFlash, setOpenFlash] = useState(false);
  const [errorImg, setErrorImg] = useState(false);

  const [category, setCategory] = useState<string>('');

  const [extraField, setExtraField] = useState<ExtraFieldsCreate[]>([]);

  const [image, setImage] = useState<File[]>([]);
  const [attachment, setAttachment] = useState<File[]>([]);

  const [autoCompleteValueTag, setAutoCompleteValueTag] = useState<string[]>([]);
  const [autoCompleteValueAuthor, setAutoCompleteValueAuthor] = useState<AutocompleteInput[]>([]);

  const [languageIds, setLanguageIds] = useState<string[]>([languageId]);
  const [selectNewLanguage, setSelectNewLanguage] = useState<boolean>(false);

  useEffect(() => {
    setLanguageIds((prev) => [...prev, languageId]);
  }, [languageId]);

  const deleteAuthor = useCallback((val: AutocompleteInput) => {
    setAutoCompleteValueAuthor((autoCompleteValue) => autoCompleteValue.filter((filterAuthors) => val.id !== filterAuthors.id));
  }, []);

  const deleteTag = useCallback((val: string) => {
    setAutoCompleteValueTag((autoCompleteValue) => autoCompleteValue.filter((filterTag) => val !== filterTag));
  }, []);

  const languageOptions = useMemo(() => {
    return (
      languageData?.reduce((acc, elem) => {
        return [...acc, ...(languageIds.includes(elem.id) ? [] : [{ value: elem.id, text: elem.name }])];
      }, [] as SelectInput[]) ?? []
    );
  }, [languageData, languageIds]);

  //Transform array of categories into an array of {value: string, text: string} since it is what select needs to work properly
  const categories: SelectInput[] = useMemo(() => {
    return (
      categoryData
        ?.filter((cat) => {
          if (contestId === undefined && roomId === undefined) {
            return !cat.contestExclusive && !cat.roomExclusive;
          }
          return true;
        })
        .reduce((acc: SelectInput[], item) => {
          return [...acc, { value: item.id, text: item.name }];
        }, [] as SelectInput[]) ?? []
    );
  }, [categoryData, contestId, roomId]);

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

  useMemo(() => {
    if (openFlash || errorImg) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, [openFlash, errorImg]);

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
    setLoading(true);
    let imageUrl = '';
    let withImageSuccess = true;
    let withAttachmentSuccess = true;
    if (
      category === '' ||
      !languageInputs[0]?.info.title ||
      !languageInputs[0]?.info.description ||
      languageInputs[0]?.info.description === '<p><br></p>'
    ) {
      setOpenFlash(true);
      setLoading(false);
      return;
    }
    let hasEmptyRequiredField = false;
    if (ideaExtraFields && extraField && !room?.withoutExtrafields) {
      ideaExtraFields.forEach((extra) => {
        if (extra.required) {
          const requiredExtraField = extraField.find((value) => value.ideaExtraFieldId === extra.id);

          if (!requiredExtraField || !requiredExtraField.value) {
            console.log(`El campo extra requerido con ID ${extra.id} no tiene un valor.`);
            setOpenFlash(true);
            setLoading(false);
            hasEmptyRequiredField = true;
            return;
          }
        }
      });
    }
    if (hasEmptyRequiredField) return;

    const acceptedImageTypes = [
      'image/gif',
      'image/jpeg',
      'image/png',
      'image/svg+xml',
      'image/webp',
      'image/bmp',
      'image/tiff',
      'image/x-icon'
    ];
    if (image && image[0]?.type && !acceptedImageTypes.includes(image[0]?.type)) {
      setErrorImg(true);
      setLoading(false);
      return;
    }

    if (image && image.length > 0) {
      imageUrl =
        (
          await uploadFn(image, () => {
            withImageSuccess = false;
            toggleToast(t('upload_image_error'));
            setLoading(false);
          })
        )[0] ?? '';
    }

    let processedFiles: attachment[] = [];

    if (attachment && attachment.length > 0) {
      const processedFilesPromises = attachment.map(async (file, index) => {
        const dataUpload: File[] = [attachment[index]!];

        const processedFile = {
          path: '',
          name: file?.name ?? '',
          size: `${file?.size ?? ''}`,
          type: file?.type ?? ''
        };

        processedFile.path =
          (
            await uploadFn(dataUpload, () => {
              withAttachmentSuccess = false;
              console.log('error al subir archivos');
            })
          )[0] ?? '';

        return processedFile;
      });

      processedFiles = await Promise.all(processedFilesPromises);
    }

    if (withImageSuccess && withAttachmentSuccess) {
      createIdeaMutation.reset();
      await createIdeaMutation
        .mutateAsync({
          type,
          categoryId: category,
          contestId: contestId,
          languagesInfo: languageInputs,
          languageId: languageId,
          tags: autoCompleteValueTag,
          authors: autoCompleteValueAuthor.map((x) => x.id),
          image: imageUrl,
          roomId: roomId,
          attachments: processedFiles,
          listExtraFields: extraField.map((field) => {
            return {
              ideaExtraFieldId: field.ideaExtraFieldId,
              value: field.type === ExtraFieldType.NUMBER ? field.value.toString() ?? '' : field.value ?? ''
            };
          }),
          ...extraParams
        })
        .then((val) => {
          sendNotifications();
          return val;
        })
        .then((idea) => router.push(`/ideas/${idea.id}/view`).catch((err) => console.log(err)))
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

  const removeLanguage = (id: string) => {
    setLanguageIds((prev) => prev.filter((x) => x !== id));
  };

  const isAllowed = checkPermission('create_idea');
  if (room && !room.freeIdeation) return <NotAuthorized />;

  return (
    <>
      {isAllowed === false && <NotAuthorized />}
      {isAllowed && (
        <>
          {openFlash && <FlashMessage setOpenFlash={setOpenFlash} open severity="error" title={t('flashMessage.title')} />}
          {errorImg && <FlashMessage setOpenFlash={setErrorImg} open severity="error" title={t('flashMessage.errorImg')} />}

          <div className="flex justify-center">
            <div className="w-full bg-white px-5 pb-10 pt-10 shadow shadow-gray-400 sm:w-4/6">
              {languageData
                ?.filter((x) => languageIds.includes(x.id))
                .map((lang) => {
                  return (
                    <div key={`${lang.id}`}>
                      <IdeaInfo language={lang} manageValues={manageLanguageInputs} removeLanguage={removeLanguage} />
                    </div>
                  );
                })}
              {selectNewLanguage && (
                <SelectWithTitle
                  title={t('newLanguage.title')}
                  label={t('newLanguage.description')}
                  required={false}
                  onChange={(val) => {
                    setLanguageIds((prev) => [...prev, val]);
                    setSelectNewLanguage(false);
                  }}
                  className="rounded-md border-2 px-4 focus:outline-none "
                  id="language-select"
                  options={languageOptions}
                  containerClassName="border-b"
                />
              )}
              <TextFieldWithTitle
                title={t('addImage.title')}
                required={false}
                id="input-file-image-idea"
                subtitle={t('addImage.subtitle')}
                type={'file'}
                onChange={onImageUpload}
                inputProps={{ multiple: false, accept: ['image/*'] }}
              />
              <div>{isRepsol && <InputTypeIdea traslations='CreateIdea.type' setType={setType} value={type} />}</div>
              <InputCategory categories={categories} setCategory={setCategory} select={!readioButtons} />
              <AutocompleteWithTitleFreesolo
                title={t('tags.title')}
                required={false}
                id="tags-of-ideas"
                value={autoCompleteValueTag}
                onChange={(event: SyntheticEvent, value: string | string[] | null) => {
                  setAutoCompleteValueTag(value as string[]);
                }}
                multiple={true}
                onDelete={deleteTag}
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
              {(!room || (room && !room.withoutExtrafields)) && (
                <div className="mb-2 border-b">
                  {ideaExtraFields?.map((extra) => (
                    <ExtraFieldDisplay
                      options={extra.options ?? ''}
                      id={extra.id}
                      key={`extraField-${extra.id}`}
                      type={extra.type}
                      title={extra.title}
                      require={extra.required}
                      onChange={(val) =>
                        setExtraField((prev) => [
                          ...prev.filter((it) => it.ideaExtraFieldId !== extra.id),
                          { ideaExtraFieldId: extra.id, value: val as string, type: extra.type }
                        ])
                      }
                      placeholder={extra.placeholder ?? ''}
                      value={extraField.find((it) => it.ideaExtraFieldId === extra.id)?.value ?? ''}
                    />
                  ))}
                </div>
              )}

              <div className="mb-2 border-b">
                <AutocompleteWithTitle
                  title={t('users.title')}
                  id="authors-of-ideas"
                  value={autoCompleteValueAuthor}
                  onChange={(event: SyntheticEvent, value: (string | AutocompleteInput) | (string | AutocompleteInput)[] | null) => {
                    setAutoCompleteValueAuthor(value as AutocompleteInput[]);
                  }}
                  multiple={true}
                  onDelete={deleteAuthor}
                  options={optionsAuthors}
                  renderInput={(params: AutocompleteRenderInputParams) => <TextField {...params} label={t('users.description')} />}
                  containerClassName=""
                  subtitle={t('users.subtitle')}
                  advice={advice}
                />
              </div>
              <div className="flex flex-1 flex-row items-end">
                <Button
                  classButton="bg-white !text-black"
                  iconLeft={faFileLines as IconProp}
                  label={t('save_draft')}
                  onClick={() => {
                    createIdea({ state: IdeaState.DRAFT }).catch((err) => console.log(err));
                  }}
                />

                <div className="flex flex-1 flex-col items-end">
                  <Button
                    classButton="w-56  max-sm:w-24 ml-4"
                    disabled={loading}
                    label={t('send_idea')}
                    onClick={() => {
                      createIdea({ state: IdeaState.PUBLISHED }).catch((err) => console.log(err));
                    }}
                  />
                </div>
              </div>
            </div>
          </div>
          {loading && <LoadingCircle />}
        </>
      )}
    </>
  );
};

export default withSnackbar(withUploadFile(withPermission(withNotification(withLanguage(CreateIdea)))));
