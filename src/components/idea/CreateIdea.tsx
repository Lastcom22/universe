/* eslint-disable @typescript-eslint/no-unsafe-member-access */
import { useState, type SyntheticEvent, type BaseSyntheticEvent, useMemo, useEffect } from 'react';
import { useTranslations } from 'next-intl';
import { api } from '@/utils/api';
import SelectWithTitle from '@/components/ui-component/SelectWithTitle';
import Button from '@/components/ui-component/Button';
import TextFieldWithTitle from '@/components/ui-component/TextFieldWithTitle';
import { TextField } from '@mui/material';
import AutocompleteWithTitle from '@/components/ui-component/AutocompleteWithTitle';
import { type AutocompleteRenderInputParams } from '@mui/material';
import { faFileLines, faMinus, faPlus } from '@fortawesome/free-solid-svg-icons';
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
import IdeaInfo, { type IdeaLanguageInputInfo } from './IdeaInfo';
import ExtraFieldDisplay from '../ui-component/ExtraFieldDisplay';
import withNotification, { type WithNotificationProps } from '@/hof/withNotification';
import withLanguage, { type WithLanguageProps } from '@/hof/withLanguage';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { type IconProp } from '@fortawesome/fontawesome-svg-core';
import FlashMessage from '@/utils/flash-messages/messages';

interface ExtraFieldsCreate {
  ideaExtraFieldId: string;
  value: string;
  type: ExtraFieldType;
}

const CreateIdea = ({
  contestId,
  toggleToast,
  uploadFn,
  checkPermission,
  sendNotifications,
  getLanguageId
}: { contestId?: string } & WithSnackbarProps & WithUploadFileProps & WithPermissionProps & WithNotificationProps & WithLanguageProps) => {
  const t = useTranslations('CreateIdea');
  const router = useRouter();
  const languageId = getLanguageId();

  const roomId = router.query.roomId as string;

  const { data: categoryData } = api.category.getAll.useQuery();
  const { data: languageData } = api.language.getAll.useQuery();
  const { data: tagData } = api.tag.getAll.useQuery();
  const { data: usersData } = api.users.getAll.useQuery();
  const { data: ideaExtraFields } = api.ideaExtraField.getAll.useQuery();

  const createIdeaMutation = api.ideas.create.useMutation();

  const [languageInputs, setLanguageInputs] = useState<IdeaLanguageInputInfo[]>([]);

  const [loading, setLoading] = useState(false);

  const [openFlash, setOpenFlash] = useState(false);

  const [category, setCategory] = useState<string>('');
  const [language, setLanguage] = useState<string>('');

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

  useMemo(() => {
    if (openFlash) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, [openFlash]);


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
    if (category === '' || language === '' || languageInputs[0]?.info.title === undefined) {
      setOpenFlash(true);
      return;
    }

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
      attachmentUrls = await uploadFn(attachment, () => {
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
          contestId: contestId,
          languagesInfo: languageInputs,
          languageId: language,
          tags: autoCompleteValueTag,
          authors: autoCompleteValueAuthor.map((x) => x.id),
          image: imageUrl,
          roomId: roomId,
          attachments: attachmentUrls,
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

  return (
    <>
      {!isAllowed && <NotAuthorized />}
      {isAllowed && (
        <>
          {openFlash && <FlashMessage setOpenFlash={setOpenFlash} open={true} severity='error' title={t("flashMessage.title")} />}

          <div className="flex justify-center">
            <div className="w-4/6 bg-white px-5 pb-10 pt-10 shadow shadow-gray-400">
              <div className="flex w-full pb-10">
                <button
                  onClick={() => setSelectNewLanguage((prev) => !prev)}
                  className="focus:shadow-outline mr-2 inline-flex h-8 w-8 items-center justify-center rounded-lg bg-secondary text-white transition-colors duration-150 hover:bg-orange-600"
                >
                  <FontAwesomeIcon icon={selectNewLanguage ? faMinus as IconProp : faPlus as IconProp} size="xs" />
                </button>
              </div>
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
                {ideaExtraFields?.map((extra) => {
                  return (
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
                  );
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
