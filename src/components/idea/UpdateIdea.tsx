/* eslint-disable react-hooks/exhaustive-deps */
/* eslint-disable @typescript-eslint/no-floating-promises */
/* eslint-disable @typescript-eslint/no-non-null-assertion */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
import { useRef, useState, useCallback, type SyntheticEvent, type BaseSyntheticEvent, useMemo, useEffect } from 'react';
import { useTranslations } from 'next-intl';
import { api } from '@/utils/api';
import { type SelectInput } from '@/components/ui-component/SelectWithTitle';
import Button from '@/components/ui-component/Button';
import TextFieldWithTitle from '@/components/ui-component/TextFieldWithTitle';
import InputFieldWithTitle from '@/components/ui-component/InputFieldWithTitle';
import { Table, Paper, TableBody, TableCell, TableContainer, TableHead, TableRow, TextField } from '@mui/material';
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
import { type AttachmentIdea, ExtraFieldType, IdeaState, type IdeaType } from '@prisma/client';
import NotAuthorized from '@/components/ui-component/NotAuthorized';
import withPermission, { type WithPermissionProps } from '@/hof/withPermission';
import IdeaInfo from './IdeaInfo';
import ExtraFieldDisplay from '../ui-component/ExtraFieldDisplay';
import withNotification, { type WithNotificationProps } from '@/hof/withNotification';
import { faTrash } from '@fortawesome/free-solid-svg-icons';
import { type IconProp } from '@fortawesome/fontawesome-svg-core';
import { useSession } from 'next-auth/react';
import FlashMessage from '@/utils/flash-messages/messages';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import InputCategory from '../ui-component/CategoryIdea/InputCategory';
import { type EdgeConfig } from '@/types/edge_config';
import { env } from '@/env.mjs';
import InputTypeIdea from '../ui-component/InputTypeIdea/TypeIdea';
import ButtonMui from '@mui/material/Button';
import { stripHtml } from '@/pages/admin/ideas';
import ExtraFieldUpdateRepsol from './ExtraFieldsUpdateRepsol';

export interface ExtraFields {
  ideaExtraFieldId: string;
  value: string;
  type: ExtraFieldType;
  ideaId: string;
  id: string;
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

const UpdateIdea = ({
  idea,
  setting,
  fromContribution,
  idUserContribution,
  toggleToast,
  uploadFn,
  checkPermission,
  sendNotifications
}: {
  idea: IdeaView;
  fromContribution: boolean;
  setting: EdgeConfig;
  idUserContribution?: string;
} & WithSnackbarProps &
  WithUploadFileProps &
  WithPermissionProps &
  WithNotificationProps) => {
  const t = useTranslations('UpdateIdea');
  const router = useRouter();
  const { data } = useSession();
  const user = data?.user;

  const room = idea.Room ?? undefined;

  const contributionId = fromContribution ? (router.query.id as string) : undefined;
  const [filtersUser, setFiltersUser] = useState<FilterType>({});

  //settings
  const readioButtons = setting.settings.categories_as_radio_buttons === 'true';
  const isRepsol = env.NEXT_PUBLIC_CONFIG_CLIENT === 'universe_repsol';
  const isUc3m = env.NEXT_PUBLIC_CONFIG_CLIENT === 'universe_uc3m';

  const { data: categoryData } = api.category.getAll.useQuery({
    idContest: idea.ideaToContest?.[0]?.contestId,
    idRoom: idea.roomId ?? undefined
  });
  const { data: tagData } = api.tagToIdea.getAll.useQuery();
  const { data: usersData, isLoading: userIsLoading } = api.users.getAll.useQuery({ where: filtersUser, take: 4 });
  const { data: ideaExtraFields } = api.ideaExtraField.getAll.useQuery();

  const [extraField, setExtraField] = useState<ExtraFields[]>([]);

  const dialogRef = useRef();
  const [open, setOpen] = useState(false);
  const [openDeleteIdea, setOpenDeleteIdeas] = useState(false);
  const [type, setType] = useState<IdeaType>(idea.type);
  const [imagePath, setImagePath] = useState<string>('');
  const [categoryId, setCategoryId] = useState<string>(idea.category.id);

  const [title, setTitle] = useState(idea.title);
  const [description, setDescription] = useState(idea.description);

  const [toAddTags, setToAddTags] = useState<string[]>([]);
  const [deletedAttachmentIds, setDeletedAttachmentIds] = useState<string[]>([]);
  const [deletedTags, setDeletedTags] = useState<string[]>([]);

  const [openFlash, setOpenFlash] = useState(false);
  const [errorAttchments, setErrorAttchments] = useState<null | string>(null);

  const [toAddAuthors, setToAddAuthors] = useState<AutocompleteInput[]>([]);
  const [deletedAuthors, setDeletedAuthors] = useState<AutocompleteInput[]>([]);

  const updateIdeaMutation = api.ideas.updateWithContribution.useMutation();
  const deleteIdeaMutation = api.ideas.delete.useMutation();

  useEffect(() => {
    if (idea.valueExtraField) {
      setExtraField(
        idea.valueExtraField.map((val) => {
          return {
            ideaExtraFieldId: val.ideaExtraFieldId,
            id: val.id,
            ideaId: val.ideaId,
            value: val.value,
            type: ideaExtraFields?.find((item) => item.id === val.ideaExtraFieldId)?.type
          } as ExtraFields;
        })
      );
    }
  }, []);

  const categories: SelectInput[] =
    categoryData
      ?.filter((cat) => {
        if (idea.ideaToContest!.length <= 0 && !idea.roomId && idea.categoryId !== cat.id) {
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
      .reduce((acc, item) => {
        return [...acc, { value: item.id, text: item.name }];
      }, [] as SelectInput[]) ?? [];

  const [loading, setLoading] = useState(false);
  const categoryName = useRef<HTMLSelectElement>(null);
  const [image, setImage] = useState<File[]>([]);
  const [uploadedImages, setUploadedImages] = useState<string[]>([...(idea.image ? [idea.image] : [])]);
  const [attachment, setAttachment] = useState<File[]>([]);
  const [oldAttachments, setOldAttachment] = useState<AttachmentIdea[] | null>(idea.attachments!);

  const [autoCompleteValueTag, setAutoCompleteValueTag] = useState<string[]>(idea.tags!.map((x) => x.name) ?? []);
  const [autoCompleteValueAuthor, setAutoCompleteValueAuthor] = useState<AutocompleteInput[]>(
    idea.authors.map((x) => ({ id: x.id, label: x.email ?? '' })) ?? ([] as AutocompleteInput[])
  );

  const arrayAuthors = useMemo(() => {
    const selectedAuthorIds = new Set(autoCompleteValueAuthor.map((author) => author.id));
    return (
      usersData?.[0]
        .filter((option) => !selectedAuthorIds.has(option.id))
        .map((option) => {
          return { id: option.id, label: option.email ?? '' };
        }) ?? ([] as AutocompleteInput[])
    );
  }, [usersData, autoCompleteValueAuthor]);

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

  const deleteAttchments = (id: string) => {
    setDeletedAttachmentIds((prevIds) => [...prevIds, id]);
    setOldAttachment(oldAttachments?.filter((a) => a.id !== id) ?? []);
  };

  const deleteIdea = () => {
    deleteIdeaMutation
      .mutateAsync({
        id: idea.id
      })
      .then(() => router.push('/ideas'))
      .catch((err) => console.log(err));
  };

  const updateIdea = async (extraParams: { state: 'PUBLISHED' | 'DRAFT' }) => {
    let imageUrl = '';
    let withImageSuccess = true;
    let withAttachmentSuccess = true;
    setLoading(true);

    if (!categoryId || !title || !description || description === '<p><br></p>' || !autoCompleteValueAuthor.length) {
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

    if (image && image.length > 0) {
      imageUrl =
        (
          await uploadFn(image, () => {
            withImageSuccess = false;
            toggleToast(t('upload_image_error'));
            setErrorAttchments('upload_image_error');
            setLoading(false);
          })
        )[0] ?? '';
    }

    let processedFiles: attachment[] = idea
      .attachments!.filter((att) => !deletedAttachmentIds.includes(att.id))
      .map((att) => ({
        path: att.path,
        name: att.name,
        size: att.size,
        type: att.type
      }));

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

      const newProcessedFiles = await Promise.all(processedFilesPromises);
      processedFiles = [...processedFiles, ...newProcessedFiles];
    }

    if (withImageSuccess && withAttachmentSuccess) {
      updateIdeaMutation.reset();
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
          type,
          id: idea.id,
          categoryId: categoryId ?? '',
          title: stripHtml(title),
          description,
          languageId: idea.languageId ?? '',
          tags: autoCompleteValueTag,
          authors: autoCompleteValueAuthor.map((author) => author.id),
          image: imageUrl,
          deleteImage: !uploadedImages.length,
          active: extraParams.state === 'DRAFT' ? false : true,
          attachments: processedFiles,
          idUserContribution: idUserContribution ?? undefined,
          contributionId: contributionId ?? undefined,
          listToDeleteTags: operationsTags.toDelete,
          listToAddTags: operationsTags.toAdd,
          listToDeleteAuthors: operationsAuthors.toDelete.map((author) => author.id),
          listToAddAuthors: operationsAuthors.toAdd.map((author) => author.id),
          listExtraFields: extraField.map((extra) => {
            return {
              id: extra.id,
              ideaExtraFieldId: extra.ideaExtraFieldId,
              ideaId: extra.ideaId,
              value: extra.type === ExtraFieldType.STRING ? extra.value : extra.value.toString()
            };
          }),
          ...extraParams
        })
        .then((val) => {
          sendNotifications();
          return val;
        })
        .then(() => {
          if (fromContribution) {
            router.push(`/ideas/${idea.id}/view`).then(() => router.reload());
          } else {
            router.push(`/ideas/${idea.id}/view`);
          }
        })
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

  const onChangeCategory = (val: string) => {
    setCategoryId(val);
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
    setAutoCompleteValueAuthor((autoCompleteValue) => {
      if (autoCompleteValue.length > 1) {
        setDeletedAuthors((prev) => [...prev, val]);
        return autoCompleteValue.filter((filterAuthors) => val.id !== filterAuthors.id);
      }
      return autoCompleteValue;
    });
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

  const handleCloseDeleteIdea = () => {
    setOpenDeleteIdeas(false);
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
      {isAllowed === false && idea.authors.some((aut) => aut.id !== user?.id) && <NotAuthorized />}
      {(isAllowed || idea.authors.some((aut) => aut.id === user?.id)) && (
        <div className="flex justify-center">
          <ModalConfirmationDelete
            ref={dialogRef}
            open={open}
            closeModal={handleClose}
            onConfirm={deleteImage}
            messageDialog={t('modalDelete.messageDialog')}
            textButton={t('modalDelete.textButton')}
          />
          <ModalConfirmationDelete
            ref={dialogRef}
            open={openDeleteIdea}
            closeModal={handleCloseDeleteIdea}
            onConfirm={deleteIdea}
            messageDialog={t('modalDelete.messageDeleteIdea')}
            textButton={t('modalDelete.textButton')}
          />
          <div className="flex justify-center">
            <div className={`w-full bg-white px-5 pb-10 pt-10 shadow shadow-gray-400 ${contributionId ? '' : 'sm:w-4/6'} `}>
              {openFlash && <FlashMessage onClose={() => setOpenFlash(false)} open message={t('flashMessage.title')} />}
              {errorAttchments && <FlashMessage open variant='snackbar' onClose={() => setErrorAttchments(null)} message={t(errorAttchments)} />}
              <div>
                <IdeaInfo title={title} description={description} setDescription={setDescription} setTitle={setTitle} />
              </div>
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
              <div>
                {isRepsol && (
                  <>
                    <InputTypeIdea traslations="UpdateIdea.type" setType={setType} value={type} />
                    <ExtraFieldUpdateRepsol
                      extraField={extraField}
                      ideaExtraFields={ideaExtraFields}
                      setExtraField={setExtraField}
                      type={type}
                      idea={idea}
                    />
                  </>
                )}
              </div>
              <InputCategory
                categories={categories}
                update
                ref={categoryName}
                setCategory={onChangeCategory}
                select={!readioButtons}
                value={categoryId}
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
              {oldAttachments && oldAttachments.length > 0 && (
                <div>
                  <TableContainer component={Paper}>
                    <Table size="small" aria-label="a dense table">
                      <TableHead>
                        <TableRow>
                          <TableCell>{t('attachments.title')}</TableCell>
                          <TableCell align="right">{t('attachments.delete')}</TableCell>
                        </TableRow>
                      </TableHead>
                      <TableBody>
                        {oldAttachments?.map((row) => (
                          <TableRow key={row.id} sx={{ '&:last-child td, &:last-child th': { border: 0 } }}>
                            <TableCell component="th" scope="row">
                              {row.name}
                            </TableCell>
                            <TableCell align="right">
                              <FontAwesomeIcon
                                icon={faTrash as IconProp}
                                size="xs"
                                onClick={() => deleteAttchments(row.id)}
                                className="ml-auto mt-2 text-secondary hover:cursor-pointer"
                              />
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </TableContainer>
                </div>
              )}
              {(!room || (room && !room.withoutExtrafields)) && !isRepsol && (
                <div className="mb-2 border-b">
                  {ideaExtraFields?.map((extra) => {
                    return (
                      <ExtraFieldDisplay
                        options={extra.options ?? ''}
                        id={extra.id}
                        descripcion={extra.description}
                        key={`extraField-${extra.id}`}
                        type={extra.type}
                        title={extra.title}
                        require={extra.required}
                        onChange={(val) =>
                          setExtraField(
                            (prev) =>
                              [
                                ...prev.filter((it) => it.ideaExtraFieldId !== extra.id),
                                {
                                  ideaExtraFieldId: extra.id,
                                  id: idea.valueExtraField?.find((item) => item.ideaExtraFieldId === extra.id)?.id,
                                  ideaId: idea.id,
                                  value: val as string,
                                  type: extra.type === ExtraFieldType.STRING ? ExtraFieldType.STRING : ExtraFieldType.NUMBER
                                }
                              ] as ExtraFields[]
                          )
                        }
                        placeholder={extra.placeholder ?? ''}
                        value={extraField.find((it) => it.ideaExtraFieldId === extra.id)?.value ?? ''}
                      />
                    );
                  })}
                </div>
              )}
              {!isUc3m && (
                <div className="mb-2 border-b">
                  <AutocompleteWithTitle
                    title={t('users.title')}
                    id="authors-of-ideas"
                    value={autoCompleteValueAuthor}
                    onInputChange={handleChangeFilter}
                    loading={userIsLoading}
                    disableClearable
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
              )}

              <div className="flex flex-1 flex-row items-end max-sm:gap-3">
                <Button
                  classButton="bg-white !text-black"
                  iconLeft={faFileLines as IconProp}
                  label={t('save_draft')}
                  onClick={() => {
                    updateIdea({ state: IdeaState.DRAFT }).catch((err) => console.log(err));
                  }}
                />

                <div className="flex flex-1 flex-col items-end">
                  <Button
                    classButton="w-56 text-white max-sm:w-32"
                    disabled={loading}
                    label={t('send_idea')}
                    onClick={() => {
                      updateIdea({ state: IdeaState.PUBLISHED }).catch((err) => console.log(err));
                    }}
                  />
                </div>
              </div>
              <div className="mt-7">
                <ButtonMui
                  className="w-32 bg-red-800 text-white hover:bg-red-900"
                  onClick={() => {
                    setOpenDeleteIdeas(true);
                  }}
                >
                  {t('attachments.delete')}
                  <span className="ml-2">
                    <FontAwesomeIcon icon={faTrash} />
                  </span>
                </ButtonMui>
              </div>
            </div>
          </div>
          {loading && <LoadingCircle />}
        </div>
      )}
    </>
  );
};

export default withSnackbar(withUploadFile(withPermission(withNotification(UpdateIdea))));
