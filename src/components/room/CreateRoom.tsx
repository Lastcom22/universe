/* eslint-disable @typescript-eslint/no-unsafe-member-access */
import withSnackbar, { type WithSnackbarProps } from '@/hoc/withSnackbar';
import withUploadFile, { type WithUploadFileProps } from '@/hof/withUploadFile';
import { api } from '@/utils/api';
import { useTranslations } from 'next-intl';
import { useRouter } from 'next/router';
import { useState, useMemo, type SyntheticEvent, type BaseSyntheticEvent, useCallback, useEffect } from 'react';
import LoadingCircle from '@/components/ui-component/LoadingCircle';
import AutocompleteWithTitle from '@/components/ui-component/AutocompleteWithTitle';
import { type AutocompleteRenderInputParams, TextField } from '@mui/material';
import { type AutocompleteInput } from '@/components/ui-component/AutocompleteWithTitle';
import Button from '@/components/ui-component/Button';
import { RoomAccess } from '@prisma/client';
import RadioButtons, { type RadioButtonInput } from '@/components/ui-component/RadioButtons';
import TextFieldWithTitle from '@/components/ui-component/TextFieldWithTitle';
import withPermission, { type WithPermissionProps } from '@/hof/withPermission';
import NotAuthorized from '@/components/ui-component/NotAuthorized';
import RoomInfo from './RoomInfo';
import withLanguage, { type WithLanguageProps } from '@/hof/withLanguage';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faMinus, faPlus } from '@fortawesome/free-solid-svg-icons';
import { type IconProp } from '@fortawesome/fontawesome-svg-core';
import SelectWithTitle, { type SelectInput } from '../ui-component/SelectWithTitle';
import FlashMessage from '@/utils/flash-messages/messages';

export type RoomLanguageInputInfo = {
  languageId: string;
  info: {
    name: string | undefined;
    description: string | undefined;
    publicDescription: string | undefined;
  };
};

const CreateRoom = ({
  toggleToast,
  uploadFn,
  checkPermission,
  getLanguageId
}: WithSnackbarProps & WithUploadFileProps & WithPermissionProps & WithLanguageProps) => {
  const t = useTranslations('Room');
  const router = useRouter();

  const languageId = getLanguageId();

  const [accessType, setAccessType] = useState<RoomAccess>(RoomAccess.DIRECT);
  const [loading, setLoading] = useState(false);
  const [autoCompleteValueCategory, setAutoCompleteValueCategory] = useState<AutocompleteInput[]>([]);
  const [secretRoom, setSecretRoom] = useState<string>('false');
  const [image, setImage] = useState<File[]>([]);

  const createRoomMutation = api.room.create.useMutation();
  const { data: categoryData } = api.category.getAll.useQuery();
  const { data: languageData } = api.language.getAll.useQuery();

  const [languageInputs, setLanguageInputs] = useState<RoomLanguageInputInfo[]>([]);

  const [languageIds, setLanguageIds] = useState<string[]>([languageId]);
  const [selectNewLanguage, setSelectNewLanguage] = useState<boolean>(false);

  const [openFlash, setOpenFlash] = useState(false);

  useMemo(() => {
    if (openFlash) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, [openFlash]);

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

  const onDeleteCategory = useCallback((val: AutocompleteInput) => {
    setAutoCompleteValueCategory((autoCompleteValue) => autoCompleteValue.filter((cat) => val.id !== cat.id));
  }, []);

  const categoryOptions: AutocompleteInput[] = useMemo(() => {
    return (
      categoryData?.map((category) => {
        return { id: category.id, label: category.name };
      }) ?? []
    );
  }, [categoryData]);

  const secretRoomSelect: RadioButtonInput[] = useMemo(() => {
    return [
      {
        value: 'true',
        text: t('secret.true')
      },
      {
        value: 'false',
        text: t('secret.false')
      }
    ];
  }, [t]);

  const roomAccessTypes: RadioButtonInput[] = useMemo(() => {
    return [
      { value: RoomAccess.DIRECT, text: t('access.direct') },
      { value: RoomAccess.INVITATION, text: t('access.invitation') },
      { value: RoomAccess.PETITION, text: t('access.petition') }
    ];
  }, [t]);

  const createRoom = async () => {
    let imageUrl = '';
    let withImageSuccess = true;

    if (accessType === null || secretRoom === '' || languageInputs[0]?.info.name === undefined) {
      setOpenFlash(true)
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

    if (withImageSuccess) {
      setLoading(true);
      await createRoomMutation
        .mutateAsync({
          languagesInfo: languageInputs,
          image: imageUrl,
          access: accessType,
          secret: secretRoom === 'true',
          categories: autoCompleteValueCategory.map((cat) => cat.id)
        })
        .then((room) => {
          router.push(`/rooms/${room.id}/view`).catch((err) => console.log(err));
        })
        .catch((err) => {
          toggleToast(t('create_room_error'));
          console.log(err);
        })
        .finally(() => setLoading(false));
    }
  };

  const onImageUpload = (e: BaseSyntheticEvent) => {
    const value = e.target.files as FileList;

    if (!value) return;

    const fileList = Array.from(value);
    setImage(fileList);
  };

  function manageLanguageInputs({
    langId,
    name,
    description,
    publicDescription
  }: {
    langId: string;
    name?: string;
    description?: string;
    publicDescription?: string;
  }) {
    const langInput = languageInputs.find((lang) => lang.languageId === langId);

    if (!langInput) {
      const input = [
        ...languageInputs,
        { languageId: langId, info: { name: name, description: description, publicDescription: publicDescription } }
      ];
      setLanguageInputs(input);
    } else {
      const newLangInput = {
        languageId: langInput.languageId,
        info: {
          name: name || langInput.info.name,
          description: description || langInput.info.description,
          publicDescription: publicDescription || langInput.info.publicDescription
        }
      };
      const inputClean = languageInputs.filter((lang) => lang.languageId !== langId);
      const input = [...inputClean, newLangInput];
      setLanguageInputs(input);
    }
  }

  const removeLanguage = (id: string) => {
    setLanguageIds((prev) => prev.filter((x) => x !== id));
  };

  const isAllowed = checkPermission('create_room');

  return (
    <>
      {!isAllowed && <NotAuthorized />}
      {isAllowed && (
        <>
          {openFlash && <FlashMessage setOpenFlash={setOpenFlash} open={true} severity='error' title={t("flashMessage.title")} />}
          <div className="flex justify-center">
            <div className="w-full sm:w-4/6 bg-white px-5 pb-10 pt-10 shadow shadow-gray-400">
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
                      <RoomInfo language={lang} manageValues={manageLanguageInputs} removeLanguage={removeLanguage} />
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
              <AutocompleteWithTitle
                title={t('category.title')}
                id="category-of-room"
                value={autoCompleteValueCategory}
                onChange={(event: SyntheticEvent, value: (string | AutocompleteInput) | (string | AutocompleteInput)[] | null) => {
                  setAutoCompleteValueCategory(value as AutocompleteInput[]);
                }}
                onDelete={onDeleteCategory}
                isOptionEqualToValue={(props, value) => value.id === props.id}
                multiple={true}
                options={categoryOptions}
                renderInput={(params: AutocompleteRenderInputParams) => <TextField {...params} label={t('category.description')} />}
                containerClassName=""
              />
              <TextFieldWithTitle
                title={t('image.title')}
                subtitle={t('image.subtitle')}
                required={false}
                id="input-file-image-room"
                type={'file'}
                onChange={onImageUpload}
                inputProps={{ multiple: false, accept: ['image/*'] }}
              />
              <RadioButtons
                containerClassName="mb-3 border-b"
                options={roomAccessTypes}
                title={t('access.title')}
                required={true}
                defaultValue={'false'}
                row
                id={'title-secret-room'}
                value={accessType}
                onChange={(ev, val) => setAccessType(val as RoomAccess)}
              />
              <RadioButtons
                options={secretRoomSelect}
                title={t('secret.title')}
                required={true}
                defaultValue={'false'}
                row
                id={'title-secret-room'}
                value={secretRoom}
                onChange={(ev, val) => setSecretRoom(val)}
              />

              <div className="flex flex-1 flex-row justify-end">
                <Button
                  classButton="w-56 mt-5 text-white max-sm:w-full "
                  label={t('save')}
                  onClick={() => {
                    createRoom().catch((err) => console.log(err));
                  }}
                />
              </div>
            </div>
          </div>
          {loading && <LoadingCircle />}
        </>
      )
      }
    </>
  );
};

export default withSnackbar(withUploadFile(withPermission(withLanguage(CreateRoom))));
