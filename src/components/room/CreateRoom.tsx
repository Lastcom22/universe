/* eslint-disable @typescript-eslint/no-unsafe-member-access */
import withSnackbar, { type WithSnackbarProps } from '@/hoc/withSnackbar';
import withUploadFile, { type WithUploadFileProps } from '@/hof/withUploadFile';
import { api } from '@/utils/api';
import InputText from '@/components/ui-component/InputText';
import { useTranslations } from 'next-intl';
import { useRouter } from 'next/router';
import { useRef, useState, useMemo, type SyntheticEvent, type BaseSyntheticEvent, useEffect } from 'react';
import LoadingCircle from '@/components/ui-component/LoadingCircle';
import AutocompleteWithTitle from '@/components/ui-component/AutocompleteWithTitle';
import { type AutocompleteRenderInputParams, TextField } from '@mui/material';
import { type AutocompleteInput } from '@/components/ui-component/AutocompleteWithTitle';
import SimpleTextInput from '@/components/ui-component/SimpleTextInput';
import Button from '@/components/ui-component/Button';
import { RoomAccess } from '@prisma/client';
import RadioButtons, { type RadioButtonInput } from '@/components/ui-component/RadioButtons';
import TextFieldWithTitle from '@/components/ui-component/TextFieldWithTitle';
import withPermission, { type WithPermissionProps } from '@/hof/withPermission';
import NotAuthorized from '@/components/ui-component/NotAuthorized';


const CreateRoom = ({ toggleToast, uploadFn, checkPermission }: WithSnackbarProps & WithUploadFileProps & WithPermissionProps) => {
    const t = useTranslations('CreateRoom');
    const router = useRouter();

    const textName = useRef<HTMLInputElement>(null);

    const [accessType, setAccessType] = useState<RoomAccess>('DIRECT')
    const [loading, setLoading] = useState(false);
    const [description, setDescription] = useState('');
    const [publicDescription, setPublicDescription] = useState('');
    const [autoCompleteValueCategory, setAutoCompleteValueCategory] = useState<AutocompleteInput[]>([]);
    const [secretRoom, setSecretRoom] = useState<string>('false');
    const [image, setImage] = useState<File[]>([]);

    const createRoomMutation = api.room.create.useMutation();
    const { data: categoryData } = api.category.getAll.useQuery();

    const categoryOptions: AutocompleteInput[] = useMemo(() => {
        return (
            categoryData?.map((category) => {
                return { id: category.id, label: category.name };
            }) ?? []
        );
    }, [categoryData]);

    useEffect(() => {
        console.log(accessType)
    }, [accessType])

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

        if (image && image.length > 0) {
            imageUrl = (await uploadFn(image, () => {
                withImageSuccess = false;
                toggleToast(t('upload_image_error'))
            }))[0] ?? ''
        }

        if (withImageSuccess) {
            setLoading(true);
            await createRoomMutation
                .mutateAsync({
                    name: textName.current?.value ?? '',
                    description: description,
                    publicDescription: publicDescription,
                    image: imageUrl,
                    access: accessType,
                    secret: secretRoom === "true",
                    categories: autoCompleteValueCategory.map((cat) => cat.id)
                })
                .then((room) => router.push(`/rooms/${room.id}/view`))
                .catch((err) => {
                    toggleToast(t('create_room_error'));
                    console.log(err);
                })
                .finally(() => setLoading(false));
        } else {
            console.log({ withImageSuccess });
        }
    };

    const onImageUpload = (e: BaseSyntheticEvent) => {
        const value = e.target.files as FileList;

        if (!value) return;

        const fileList = Array.from(value);
        setImage(fileList);
    };

    const isAllowed = checkPermission('create_room')

    return (
        <>
            {!isAllowed && <NotAuthorized />}
            {isAllowed && (
                <>
                    <div className="w-4/6 bg-white px-5 pb-10 shadow shadow-gray-400">
                        <InputText
                            title={t('title.title')}
                            required={true}
                            id="create-room-title"
                            ref={textName}
                            className="rounded-md border-2 px-4 py-2 focus:outline-none"
                            type="search"
                        />
                        <SimpleTextInput
                            title={t('description.title')}
                            required={true}
                            theme="snow"
                            changeText={(txt) => setDescription(txt)}
                            textValue={description}
                            id="create-room-description"
                            placeholder={t('description.description')}
                            selectorContainer={t('description.description')}
                        />
                        <SimpleTextInput
                            title={t('publicDescription.title')}
                            required={false}
                            theme="snow"
                            changeText={(txt) => setPublicDescription(txt)}
                            textValue={publicDescription}
                            id="create-room-additional-info"
                            placeholder={t('publicDescription.description')}
                            selectorContainer={t('publicDescription.description')}
                        />
                        <AutocompleteWithTitle
                            title={t('category.title')}
                            id="category-of-room"
                            value={autoCompleteValueCategory}
                            onChange={(event: SyntheticEvent, value: (string | AutocompleteInput) | (string | AutocompleteInput)[] | null) => {
                                setAutoCompleteValueCategory(value as AutocompleteInput[]);
                            }}
                            isOptionEqualToValue={(props, value) => value.id === props.id}
                            multiple={true}
                            options={categoryOptions}
                            renderInput={(params: AutocompleteRenderInputParams) => <TextField {...params} label={t('category.description')} />}
                            containerClassName=""
                        />
                        <TextFieldWithTitle
                            title={t('image.title')}
                            required={false}
                            id="input-file-image-room"
                            type={'file'}
                            onChange={onImageUpload}
                            inputProps={{ multiple: false, accept: ['image/*'] }}
                        />
                        <RadioButtons
                            containerClassName='mb-3 border-b'
                            options={roomAccessTypes}
                            title={'access.title'}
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
                    </div>
                    <div className="flex flex-1 flex-row items-end">
                        <Button
                            classButton="w-56 text-white"
                            label={t('save')}
                            onClick={() => {
                                createRoom().catch((err) => console.log(err));
                            }}
                        />
                    </div>
                    {loading && <LoadingCircle />}
                </>
            )}
        </>
    )
};

export default withSnackbar(withUploadFile(withPermission(CreateRoom)))