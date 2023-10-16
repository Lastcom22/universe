/* eslint-disable @typescript-eslint/no-unsafe-member-access */
import withSnackbar, { type WithSnackbarProps } from '@/hoc/withSnackbar';
import withUploadFile, { type WithUploadFileProps } from '@/hof/withUploadFile';
import { api } from '@/utils/api';
import { useTranslations } from 'next-intl';
import { useRouter } from 'next/router';
import { useState, useMemo, type SyntheticEvent, type BaseSyntheticEvent, useCallback, useEffect, useRef } from 'react';
import LoadingCircle from '@/components/ui-component/LoadingCircle';
import AutocompleteWithTitle from '@/components/ui-component/AutocompleteWithTitle';
import { type AutocompleteRenderInputParams, TextField } from '@mui/material';
import { type AutocompleteInput } from '@/components/ui-component/AutocompleteWithTitle';
import Button from '@/components/ui-component/Button';
import { RoomAccess } from '@prisma/client';
import RadioButtons, { type RadioButtonInput } from '@/components/ui-component/RadioButtons';
import withPermission, { type WithPermissionProps } from '@/hof/withPermission';
import NotAuthorized from '@/components/ui-component/NotAuthorized';
import RoomInfo from './RoomInfo';
import { type RoomLanguageInputInfo } from './CreateRoom';
import InputFieldWithTitle from '../ui-component/InputFieldWithTitle';
import ModalConfirmationDelete from '../ui-component/ModalConfirmationDelete';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { type IconProp } from '@fortawesome/fontawesome-svg-core';
import { faMinus, faPlus } from '@fortawesome/free-solid-svg-icons';
import SelectWithTitle, { type SelectInput } from '../ui-component/SelectWithTitle';

const UpdateRoom = ({ toggleToast, uploadFn, checkPermission }: WithSnackbarProps & WithUploadFileProps & WithPermissionProps) => {
  const t = useTranslations('Room');
  const router = useRouter();

  const id = router.query.id as string;
  const { data: room } = api.room.get.useQuery({ id: id });
  const updateRoomMutation = api.room.update.useMutation();
  const { data: categoryData } = api.category.getAll.useQuery();
  const { data: languageData } = api.language.getAll.useQuery();

  const [accessType, setAccessType] = useState<RoomAccess>(room?.access ?? RoomAccess.DIRECT);
  const [loading, setLoading] = useState(false);
  const [secretRoom, setSecretRoom] = useState<string>(room?.secret.toString() ?? 'false');

  const dialogRef = useRef();
  const [open, setOpen] = useState(false);
  const [imagePath, setImagePath] = useState<string>('');
  const [image, setImage] = useState<File[]>([]);
  const [uploadedImages, setUploadedImages] = useState<string[]>([...(room?.image ? [room.image] : [])]);

  const [toAddCategories, setToAddCategories] = useState<AutocompleteInput[]>([]);
  const [deletedCategories, setDeletedCategories] = useState<AutocompleteInput[]>([]);

  const [languageInputs, setLanguageInputs] = useState<RoomLanguageInputInfo[]>(
    room?.roomInfo.map((info) => {
      return {
        languageId: info.languageId,
        info: { name: info.name, description: info.description, publicDescription: info.publicDescription ?? '' }
      };
    }) ?? ([] as RoomLanguageInputInfo[])
  );
  const [autoCompleteValueCategory, setAutoCompleteValueCategory] = useState<AutocompleteInput[]>(
    room?.categories.map((x) => {
      return { id: x.id, label: x.name };
    }) ?? ([] as AutocompleteInput[])
  );

  const [languageIds, setLanguageIds] = useState<string[]>(room?.roomInfo?.map((x) => x.languageId) ?? []);
  const [selectNewLanguage, setSelectNewLanguage] = useState<boolean>(false);

  useEffect(() => {
    setLanguageIds((prev) => [...prev, ...(room?.roomInfo?.map((x) => x.languageId) ?? [])]);
  }, [room]);

  const languageOptions = useMemo(() => {
    return (
      languageData?.reduce((acc, elem) => {
        return [...acc, ...(languageIds.includes(elem.id) ? [] : [{ value: elem.id, text: elem.name }])];
      }, [] as SelectInput[]) ?? []
    );
  }, [languageData, languageIds]);

  useEffect(() => {
    setLanguageInputs(
      room?.roomInfo.map((info) => {
        return {
          languageId: info.languageId,
          info: { name: info.name, description: info.description, publicDescription: info.publicDescription ?? '' }
        };
      }) ?? ([] as RoomLanguageInputInfo[])
    );
    setAutoCompleteValueCategory(
      room?.categories.map((x) => {
        return { id: x.id, label: x.name };
      }) ?? ([] as AutocompleteInput[])
    );
    setAccessType(room?.access ?? RoomAccess.DIRECT);
    setSecretRoom(room?.secret.toString() ?? 'false');
  }, [room]);

  const deleteCategory = useCallback((val: AutocompleteInput) => {
    setDeletedCategories((prev) => [...prev, val]);
    setAutoCompleteValueCategory((autoCompleteValue) => autoCompleteValue.filter((filterCategories) => val.id !== filterCategories.id));
  }, []);

  const addCategory = useCallback((val: AutocompleteInput | AutocompleteInput[]) => {
    const newCategory = !Array.isArray(val) ? [val] : val;
    setToAddCategories(newCategory);
    setAutoCompleteValueCategory(newCategory);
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

  const updateRoom = async () => {
    let imageUrl = '';
    let withImageSuccess = true;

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
      await updateRoomMutation
        .mutateAsync({
          languagesInfo: languageInputs,
          image: imageUrl,
          access: accessType,
          secret: secretRoom === 'true',
          listToDeleteCategories: deletedCategories.map((cat) => cat.id),
          listToAddCategories: toAddCategories.map((cat) => cat.id),
          id: id
        })
        .then((room) => router.push(`/rooms/${room.id}/view`))
        .catch((err) => {
          toggleToast(t('update_room_error'));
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
          name: name ?? langInput.info.name,
          description: description ?? langInput.info.description,
          publicDescription: publicDescription ?? langInput.info.publicDescription
        }
      };
      const inputClean = languageInputs.filter((lang) => lang.languageId !== langId);
      const input = [...inputClean, newLangInput];
      setLanguageInputs(input);
    }
  }

  const removeImgCallback = (imagePath: string) => {
    setOpen(true);
    setImagePath(imagePath);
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

  const removeLanguage = (id: string) => {
    setLanguageIds((prev) => prev.filter((x) => x !== id));
  };

  const isAllowed = checkPermission('update_room');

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
                      <RoomInfo
                        language={lang}
                        info={languageInputs.find((x) => x.languageId === lang.id)}
                        manageValues={manageLanguageInputs}
                        removeLanguage={removeLanguage}
                      />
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
                  addCategory(value as AutocompleteInput[]);
                }}
                onDelete={deleteCategory}
                isOptionEqualToValue={(props, value) => value.id === props.id}
                multiple={true}
                options={categoryOptions}
                renderInput={(params: AutocompleteRenderInputParams) => <TextField {...params} label={t('category.description')} />}
                containerClassName=""
              />
              <InputFieldWithTitle
                title={t('image.title')}
                required={false}
                id="input-file-image-room"
                type={'file'}
                onChange={onImageUpload}
                inputProps={{ multiple: false, accept: ['image/*'] }}
                images={uploadedImages}
                removeImgCallback={removeImgCallback}
              />
              <RadioButtons
                containerClassName="mb-3 border-b"
                options={roomAccessTypes}
                title={t('access.title')}
                required={true}
                row
                id={'title-secret-room'}
                value={accessType}
                onChange={(ev, val) => setAccessType(val as RoomAccess)}
              />
              <RadioButtons
                options={secretRoomSelect}
                title={t('secret.title')}
                required={true}
                row
                id={'title-secret-room'}
                value={secretRoom}
                onChange={(ev, val) => setSecretRoom(val)}
              />
              <div className="flex justify-end">
                <Button
                  classButton="w-56 text-white"
                  label={t('save')}
                  onClick={() => {
                    updateRoom().catch((err) => console.log(err));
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

export default withSnackbar(withUploadFile(withPermission(UpdateRoom)));
