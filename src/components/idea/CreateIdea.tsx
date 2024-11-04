/* eslint-disable @typescript-eslint/no-non-null-assertion */
/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
import { useState, type SyntheticEvent, type BaseSyntheticEvent, useMemo, useEffect, useCallback } from 'react';
import { useTranslations } from 'next-intl';
import { api } from '@/utils/api';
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
import { type ContestToLanguage, ExtraFieldType, IdeaState, type IdeaType } from '@prisma/client';
import NotAuthorized from '@/components/ui-component/NotAuthorized';
import IdeaInfo from './IdeaInfo';
import ExtraFieldDisplay from '../ui-component/ExtraFieldDisplay';
import withNotification, { type WithNotificationProps } from '@/hof/withNotification';
import withLanguage, { type WithLanguageProps } from '@/hof/withLanguage';
import { type IconProp } from '@fortawesome/fontawesome-svg-core';
import FlashMessage from '@/utils/flash-messages/messages';
import InputCategory from '../ui-component/CategoryIdea/InputCategory';
import { type EdgeConfig } from '@/types/edge_config';
import { env } from '@/env.mjs';
import InputTypeIdea from '../ui-component/InputTypeIdea/TypeIdea';
import Loader from '../ui-component/Loader';
import { stripHtml } from '@/pages/admin/ideas';
import ExtraFieldRepsol from './ExtraFieldsCreateRepsol';

export interface ExtraFieldsCreate {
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

type FilterType = {
  OR?: Array<{
    name?: { contains: string; mode: 'insensitive' };
    details?: {
      OR?: Array<{ firstName?: { contains: string; mode: 'insensitive' } } | { firstLastName?: { contains: string; mode: 'insensitive' } }>;
    };
  }>;
};

const CreateIdea = ({
  contestId,
  contestInfo,
  setting,
  contestRoomId,
  userId,
  toggleToast,
  uploadFn,
  checkPermission,
  sendNotifications,
  getLanguageId
}: {
  contestId?: string;
  setting: EdgeConfig;
  userId: string | undefined;
  contestRoomId?: string | null;
  contestInfo?: ContestToLanguage[] | undefined;
} & WithSnackbarProps &
  WithUploadFileProps &
  WithPermissionProps &
  WithNotificationProps &
  WithLanguageProps) => {
  const t = useTranslations('CreateIdea');
  const router = useRouter();
  const languageId = getLanguageId();

  const [filtersUser, setFiltersUser] = useState<FilterType>({});

  const roomId = router.query.roomId as string;

  const { data: room, isLoading: isLoadingRoom } = roomId ? api.room.get.useQuery({ id: roomId }) : { data: null, isLoading: false };
  const { data: categoryData } = api.category.getAll.useQuery({ idContest: contestId, idRoom: roomId });
  const { data: tagData } = api.tagToIdea.getAll.useQuery();
  const { data: usersData, isLoading: userIsLoading } = api.users.getAll.useQuery({ where: filtersUser, take: 4 });
  const { data: ideaExtraFields } = api.ideaExtraField.getAll.useQuery();

  //settings
  const readioButtons = setting.settings.categories_as_radio_buttons === 'true';
  const isRepsol = env.NEXT_PUBLIC_CONFIG_CLIENT === 'universe_repsol';
  const isUc3m = env.NEXT_PUBLIC_CONFIG_CLIENT === 'universe_uc3m';

  const createIdeaMutation = api.ideas.create.useMutation();

  const [loading, setLoading] = useState(false);

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');

  const [type, setType] = useState<IdeaType>('IDEA');

  const [openFlash, setOpenFlash] = useState(false);
  const [errorAttchments, setErrorAttchments] = useState<null | string>(null);

  const [category, setCategory] = useState<string>('');

  const [extraField, setExtraField] = useState<ExtraFieldsCreate[]>([]);

  const [image, setImage] = useState<File[]>([]);
  const [attachment, setAttachment] = useState<File[]>([]);

  const [autoCompleteValueTag, setAutoCompleteValueTag] = useState<string[]>([]);
  const [autoCompleteValueAuthor, setAutoCompleteValueAuthor] = useState<AutocompleteInput[]>([]);

  const deleteAuthor = useCallback((val: AutocompleteInput) => {
    setAutoCompleteValueAuthor((autoCompleteValue) => autoCompleteValue.filter((filterAuthors) => val.id !== filterAuthors.id));
  }, []);

  const deleteTag = useCallback((val: string) => {
    setAutoCompleteValueTag((autoCompleteValue) => autoCompleteValue.filter((filterTag) => val !== filterTag));
  }, []);

  //Transform array of categories into an array of {value: string, text: string} since it is what select needs to work properly
  const categories: SelectInput[] = useMemo(() => {
    return (
      categoryData
        ?.filter((cat) => {
          if (contestId === undefined && roomId === undefined) {
            if (isRepsol) {
              const typeSuffix = type === 'IMPROVABLE' ? '(Experiencia Me.)' : type === 'POSITIVE' ? '(Experiencia Po.)' : `(Idea)`;
              return !cat.contestExclusive && !cat.roomExclusive && cat.name.endsWith(typeSuffix);
            }
            return !cat.contestExclusive && !cat.roomExclusive;
          }
          if (isRepsol) {
            const typeSuffix = type === 'IMPROVABLE' ? '(Experiencia Me.)' : type === 'POSITIVE' ? '(Experiencia Po.)' : `(Idea)`;
            return cat.name.endsWith(typeSuffix);
          }
          return true;
        })
        .reduce((acc: SelectInput[], item) => {
          return [...acc, { value: item.id, text: item.name }];
        }, [] as SelectInput[]) ?? []
    );
  }, [categoryData, contestId, roomId, type, isRepsol]);

  const optionsTags = useMemo(() => {
    return tagData?.map((option) => option.name) ?? [];
  }, [tagData]);

  const optionsAuthors = useMemo(() => {
    return (
      usersData?.[0]
        .filter((user) => userId && user.id !== userId)
        .map((option) => {
          return { id: option.id, label: option.email ?? '' };
        }) ?? []
    );
  }, [userId, usersData]);

  const handleChangeFilter = (event: SyntheticEvent, value: string) => {
    const newFilters: FilterType = {
      OR: [
        {
          name: { contains: value, mode: 'insensitive' }
        },
        {
          details: {
            OR: [{ firstName: { contains: value, mode: 'insensitive' } }, { firstLastName: { contains: value, mode: 'insensitive' } }]
          }
        }
      ]
    };
    setFiltersUser(newFilters);
  };

  useMemo(() => {
    if (openFlash || errorAttchments) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, [openFlash, errorAttchments]);

  const createIdea = async (extraParams: { state: 'DRAFT' | 'PUBLISHED' | 'DELETED' }) => {
    setLoading(true);
    let imageUrl = '';
    let withImageSuccess = true;
    let withAttachmentSuccess = true;
    if (category === '' || !title || !description || description === '<p><br></p>') {
      setOpenFlash(true);
      setLoading(false);
      return;
    }
    let hasEmptyRequiredField = false;
    if (ideaExtraFields && extraField && !room?.withoutExtrafields) {
      ideaExtraFields.forEach((extra) => {
        if (extra.required) {
          const requiredExtraField = extraField.find((value) => value.ideaExtraFieldId === extra.id);

          if (!requiredExtraField || !requiredExtraField.value || requiredExtraField.value === '<p><br></p>') {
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
      setErrorAttchments('upload_image_error');
      setLoading(false);
      return;
    }

    if (image && image.length > 0) {
      imageUrl =
        (
          await uploadFn(image, () => {
            withImageSuccess = false;
            setErrorAttchments('upload_image_error');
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
              setErrorAttchments('upload_attachments_error');
              setLoading(false);
            })
          )[0] ?? '';

        return processedFile;
      });

      processedFiles = await Promise.all(processedFilesPromises);
    }

    if (withImageSuccess && withAttachmentSuccess) {
      setOpenFlash(false);
      createIdeaMutation.reset();
      await createIdeaMutation
        .mutateAsync({
          type,
          categoryId: category,
          contestId: contestId,
          description: description,
          title: stripHtml(title),
          active: extraParams.state === 'DRAFT' ? false : true,
          languageId: languageId,
          tags: autoCompleteValueTag,
          authors: autoCompleteValueAuthor.map((x) => x.id),
          image: imageUrl,
          roomId: roomId ?? contestRoomId ?? undefined,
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
        .then((idea) => router.push(`/ideas/${idea.id}/view?success=true`).catch((err) => console.log(err)))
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

  const isAllowed = checkPermission('create_idea');

  if (isLoadingRoom) return <Loader />;

  if ((room && !room.freeIdeation) || (roomId && !room)) return <NotAuthorized />;

  return (
    <>
      {isAllowed === false && <NotAuthorized />}
      {isAllowed && (
        <>
          {openFlash && <FlashMessage open onClose={() => setOpenFlash(false)} message={t('flashMessage.title')} />}
          {errorAttchments && <FlashMessage open variant='snackbar' onClose={() => setErrorAttchments(null)} message={t(errorAttchments)} />}

          <div className="mx-auto flex flex-col items-center">
            {contestInfo && (
              <div className="mb-5 w-full bg-white px-5 pb-10 pt-10 shadow shadow-gray-400 sm:w-4/6">
                <p className="text-sm text-gray-700 decoration-inherit">
                  <b>{t('nameContest')}: </b>
                  {contestInfo.find((c) => c.languageId === languageId)?.title ?? contestInfo[0]?.title ?? ''}
                </p>
              </div>
            )}
            <div className="w-full bg-white px-5 pb-10 pt-10 shadow shadow-gray-400 sm:w-4/6">
              <div>
                <IdeaInfo title={title} description={description} setDescription={setDescription} setTitle={setTitle} />
              </div>
              <TextFieldWithTitle
                title={t('addImage.title')}
                required={false}
                id="input-file-image-idea"
                subtitle={t('addImage.subtitle')}
                type={'file'}
                onChange={onImageUpload}
                inputProps={{ multiple: false, accept: ['image/*'] }}
              />
              <div>
                {isRepsol && (
                  <>
                    <InputTypeIdea traslations="CreateIdea.type" setType={setType} value={type} />
                    <ExtraFieldRepsol extraField={extraField} ideaExtraFields={ideaExtraFields} setExtraField={setExtraField} type={type} />
                  </>
                )}
              </div>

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
              {(!room || (room && !room.withoutExtrafields)) && !isRepsol && (
                <div className="mb-2 border-b">
                  {ideaExtraFields?.map((extra) => (
                    <ExtraFieldDisplay
                      options={extra.options ?? ''}
                      id={extra.id}
                      descripcion={extra.description}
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
              {!isUc3m && (
                <div className="mb-2 border-b">
                  <AutocompleteWithTitle
                    title={t('users.title')}
                    id="authors-of-ideas"
                    value={autoCompleteValueAuthor}
                    onChange={(event: SyntheticEvent, value: (string | AutocompleteInput) | (string | AutocompleteInput)[] | null) => {
                      setAutoCompleteValueAuthor(value as AutocompleteInput[]);
                    }}
                    multiple={true}
                    loading={userIsLoading}
                    onInputChange={handleChangeFilter}
                    onDelete={deleteAuthor}
                    options={optionsAuthors}
                    renderInput={(params: AutocompleteRenderInputParams) => <TextField {...params} label={t('users.description')} />}
                    containerClassName=""
                    subtitle={t('users.subtitle')}
                    advice={advice}
                  />
                </div>
              )}

              <div className="flex flex-1 flex-row items-end">
                <Button
                  white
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
