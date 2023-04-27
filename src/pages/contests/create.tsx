/* eslint-disable @typescript-eslint/no-unsafe-member-access */
import { type ReactElement, useRef, useState, type SyntheticEvent, type BaseSyntheticEvent, useMemo } from 'react';
import { useTranslations } from 'next-intl';
import Layout from '@/layout';
import { getLocaleMessages } from '@/utils/messages';
import { api } from '@/utils/api';
import InputText from '@/components/ui-component/InputText';
import Select from '@/components/ui-component/Select';
import Button from '@/components/ui-component/Button';
import TextFieldWithTitle from '@/components/ui-component/TextFieldWithTitle';
import { type AutocompleteRenderInputParams, TextField } from '@mui/material';
import { faFileLines } from '@fortawesome/free-solid-svg-icons';
import 'react-quill/dist/quill.snow.css';
import SimpleTextInput from '@/components/ui-component/SimpleTextInput';
import { useRouter } from 'next/router';
import uploadFile from '@/hooks/uploadFile';
import AutocompleteWithTitle from '@/components/ui-component/AutocompleteWithTitle';
import { type AutocompleteInput } from '@/components/ui-component/AutocompleteWithTitle';
import { ContestVisibility } from '@prisma/client';
import { type SelectInput } from '@/components/ui-component/Select';
import { type RadioButtonInput } from '@/components/ui-component/RadioButtons';
import RadioButtons from '@/components/ui-component/RadioButtons';

const CreateContest = ({}) => {
  const t = useTranslations('CreateContest');
  const router = useRouter();

  const createContestMutation = api.contest.create.useMutation();
  const { data: roomData } = api.room.getAll.useQuery();
  const { data: categoryData } = api.category.getAll.useQuery();

  const categoryOptions: AutocompleteInput[] = useMemo(() => {
    return (
      categoryData?.map((category) => {
        return { id: category.id, label: category.name };
      }) ?? []
    );
  }, [categoryData]);

  const rooms: SelectInput[] = useMemo(() => {
    return (
      roomData?.reduce(
        (acc, item) => {
          return [...acc, { value: item.id, text: item.name }];
        },
        [{ value: null, text: t('room.description') }] as SelectInput[]
      ) ?? []
    );
  }, [roomData, t]);

  const visibilities: RadioButtonInput[] = useMemo(() => {
    return [
      {
        value: ContestVisibility.PRIVATE,
        text: t('visibility_private')
      },
      {
        value: ContestVisibility.PUBLIC,
        text: t('visibility_public')
      }
    ];
  }, [t]);

  const privateIdeationSelect: RadioButtonInput[] = useMemo(() => {
    return [
      {
        value: 'true',
        text: t('privateIdeation_true')
      },
      {
        value: 'false',
        text: t('privateIdeation_false')
      }
    ];
  }, [t]);

  const textTitle = useRef<HTMLInputElement>(null);
  const startDate = useRef<HTMLInputElement>(null);
  const voteDate = useRef<HTMLInputElement>(null);
  const deliberationDate = useRef<HTMLInputElement>(null);
  const endDate = useRef<HTMLInputElement>(null);
  const room = useRef<HTMLSelectElement>(null);
  const [visibility, setVisibility] = useState<string>('PRIVATE');
  const [privateIdeation, setPrivateIdeation] = useState<string>('true');

  const [description, setDescription] = useState('');
  const [additionalInfo, setAdditionalInfo] = useState('');
  const [loading, setLoading] = useState(false);
  const [autoCompleteValueCategory, setAutoCompleteValueCategory] = useState<AutocompleteInput[]>([]);

  const [image, setImage] = useState<File[]>([]);
  const [legalBases, setLegalBases] = useState<File[]>([]);

  const createContest = async () => {
    let imageUrl = '';
    let legalBaseUrl = '';
    let withImageSuccess = true;
    let withLegalBasesSuccess = true;

    if (image && image.length > 0) {
      const uploadedFileUrl = await uploadFile(image).catch((err) => {
        console.log(err);
        withImageSuccess = false;
      });
      imageUrl = uploadedFileUrl && uploadedFileUrl.length > 0 ? uploadedFileUrl[0] ?? '' : '';
    }

    if (legalBases && legalBases.length > 0) {
      const legalBasesUrls =
        (await uploadFile(legalBases).catch((err) => {
          console.log(err);
          withLegalBasesSuccess = false;
        })) ?? [];
      legalBaseUrl = legalBasesUrls && legalBasesUrls.length > 0 ? legalBasesUrls[0] ?? '' : '';
    }
    const now = new Date()
    const week = new Date()
    week.setDate(now.getDate()+7)

    if (withImageSuccess && withLegalBasesSuccess) {
      createContestMutation.reset();
      setLoading(true);
      await createContestMutation
        .mutateAsync({
          title: textTitle.current?.value ?? '',
          description: description,
          additionalInformation: additionalInfo,
          image: imageUrl,
          legalBases: legalBaseUrl,
          roomId: room.current?.value,
          categories: autoCompleteValueCategory.map((cat) => cat.id),
          startDate: startDate.current?.value ? new Date(startDate.current.value) : now,
          endDate: endDate.current?.value ? new Date(endDate.current.value) : week,
          voteDate: voteDate.current?.value ? new Date(voteDate.current?.value) : undefined,
          deliberationDate: deliberationDate.current?.value ? new Date(deliberationDate.current?.value) : undefined,
          visibility: visibility === 'PUBLIC' ? ContestVisibility.PUBLIC : ContestVisibility.PRIVATE,
          privateIdeation: privateIdeation === 'true'
        })
        .then((contest) => router.push(`/contests/${contest.id}/view`))
        .catch((err) => console.log(err))
        .finally(() => setLoading(false));
    } else {
      // TOAST ERROR
      console.log({ withImageSuccess, withLegalBasesSuccess });
    }
  };

  const onImageUpload = (e: BaseSyntheticEvent) => {
    const value = e.target.files as FileList;

    if (!value) return;

    const fileList = Array.from(value);
    setImage(fileList);
  };

  const onLegalBasesUpload = (e: BaseSyntheticEvent) => {
    const value = e.target.files as FileList;

    if (!value) return;

    const fileList = Array.from(value);
    setLegalBases(fileList);
  };

  return (
    <>
      <div className="w-4/6 bg-white px-5 pb-10 shadow shadow-gray-400">
        <InputText
          label={t('title.title')}
          required={true}
          id="create-contest-title"
          ref={textTitle}
          className="rounded-md border-2 px-4 py-2 focus:outline-none"
          type="search"
        />
        <SimpleTextInput
          label={t('description.title')}
          required={true}
          theme="snow"
          changeText={(txt) => setDescription(txt)}
          textValue={description}
          id="create-contest-description"
          placeholder={t('description.description')}
          selectorContainer={t('description.description')}
        />
        <SimpleTextInput
          label={t('additionalInformation.title')}
          required={false}
          theme="snow"
          changeText={(txt) => setAdditionalInfo(txt)}
          textValue={additionalInfo}
          id="create-contest-additional-info"
          placeholder={t('additionalInformation.description')}
          selectorContainer={t('additionalInformation.description')}
        />
        <div className="mb-2 border-b">
          <AutocompleteWithTitle
            label={t('category.title')}
            id="category-of-contest"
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
        </div>
        <Select
          label={t('room.title')}
          required={false}
          ref={room}
          className="rounded-md border-2 px-4 py-2 focus:outline-none "
          id="room-select"
          options={rooms}
          containerClassName="border-b"
          subtitle={t('room.subtitle')}
        />
        <RadioButtons
          options={visibilities}
          title={t('privateIdeation_title')}
          required={true}
          id={'title-visibilities-id'}
          defaultValue={ContestVisibility.PRIVATE}
          row
          value={visibility}
          onChange={(ev, val) => setVisibility(val)}
          subtitle={t('visibility_subtitle')}
        />
        <RadioButtons
          containerClassName="mt-5"
          options={privateIdeationSelect}
          title={t('privateIdeation_title')}
          required={true}
          id={'title-privateIdeation-id'}
          defaultValue={'true'}
          row
          value={'true'}
          onChange={(ev, val) => setPrivateIdeation(val)}
          subtitle={t('privateIdeation_subtitle')}
        />
        <TextFieldWithTitle
          label={t('addImage.title')}
          required={false}
          id="input-file-image-contest"
          subtitle={t('addImage.subtitle')}
          type={'file'}
          onChange={onImageUpload}
          fileNames={image.reduce((acc, item) => {
            return acc + item.name;
          }, ' ')}
          inputProps={{ multiple: false, accept: ['image/*'] }}
        />
        <TextFieldWithTitle
          label={t('addLegalBases.title')}
          required={false}
          id="input-file-legalBases-contest"
          type={'file'}
          onChange={onLegalBasesUpload}
          fileNames={legalBases.reduce((acc, item) => {
            return acc + item.name;
          }, ' ')}
          inputProps={{
            multiple: false,
            accept: [
              'application/pdf',
              'application/vnd.ms-excel',
              'application/msword',
              'application/vnd.ms-powerpoint',
              'application/zip',
              'application/x-7z-compressed'
            ]
          }}
        />
        <div className="flex">
          <div className="mr-2 w-2/4">
            <InputText
              label={t('startDate.title')}
              required={true}
              id="create-contest-startDate"
              ref={startDate}
              className="rounded-md border-2 px-4 py-2 focus:outline-none"
              type="datetime-local"
            />
          </div>
          <div className="ml-2 w-2/4">
            <InputText
              label={t('endDate.title')}
              required={true}
              id="create-contest-endDate"
              ref={endDate}
              className="rounded-md border-2 px-4 py-2 focus:outline-none"
              type="datetime-local"
            />
          </div>
        </div>
        <div className="flex">
          <div className="mr-2 w-2/4">
            <InputText
              label={t('voteDate.title')}
              required={false}
              id="create-contest-voteDate"
              ref={voteDate}
              className="rounded-md border-2 px-4 py-2 focus:outline-none"
              type="datetime-local"
              subtitle={t('voteDate.subtitle')}
            />
          </div>
          <div className="ml-2 w-2/4">
            <InputText
              label={t('deliberationDate.title')}
              required={false}
              id="create-contest-deliberationDate"
              ref={deliberationDate}
              className="rounded-md border-2 px-4 py-2 focus:outline-none"
              type="datetime-local"
              subtitle={t('deliberationDate.subtitle')}
            />
          </div>
        </div>
      </div>

      <div className="flex flex-1 flex-row items-end">
        <Button
          classButton="bg-white text-stone-950"
          iconLeft={faFileLines}
          label={t('save')}
          onClick={() => {
            createContest().catch((err) => console.log(err));
          }}
        />
      </div>
      {loading && (
        <div className="fixed top-0 z-50 h-full w-full backdrop-brightness-50">
          <div role="status" className="absolute top-1/2 left-1/2">
            <svg
              aria-hidden="true"
              className="mr-2 h-8 w-8 animate-spin fill-secondary text-gray-200 dark:text-primary"
              viewBox="0 0 100 101"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                d="M100 50.5908C100 78.2051 77.6142 100.591 50 100.591C22.3858 100.591 0 78.2051 0 50.5908C0 22.9766 22.3858 0.59082 50 0.59082C77.6142 0.59082 100 22.9766 100 50.5908ZM9.08144 50.5908C9.08144 73.1895 27.4013 91.5094 50 91.5094C72.5987 91.5094 90.9186 73.1895 90.9186 50.5908C90.9186 27.9921 72.5987 9.67226 50 9.67226C27.4013 9.67226 9.08144 27.9921 9.08144 50.5908Z"
                fill="currentColor"
              />
              <path
                d="M93.9676 39.0409C96.393 38.4038 97.8624 35.9116 97.0079 33.5539C95.2932 28.8227 92.871 24.3692 89.8167 20.348C85.8452 15.1192 80.8826 10.7238 75.2124 7.41289C69.5422 4.10194 63.2754 1.94025 56.7698 1.05124C51.7666 0.367541 46.6976 0.446843 41.7345 1.27873C39.2613 1.69328 37.813 4.19778 38.4501 6.62326C39.0873 9.04874 41.5694 10.4717 44.0505 10.1071C47.8511 9.54855 51.7191 9.52689 55.5402 10.0491C60.8642 10.7766 65.9928 12.5457 70.6331 15.2552C75.2735 17.9648 79.3347 21.5619 82.5849 25.841C84.9175 28.9121 86.7997 32.2913 88.1811 35.8758C89.083 38.2158 91.5421 39.6781 93.9676 39.0409Z"
                fill="currentFill"
              />
            </svg>
            <span className="sr-only">Loading...</span>
          </div>
        </div>
      )}
    </>
  );
};

CreateContest.getLayout = function getLayout(page: ReactElement) {
  return <Layout>{page}</Layout>;
};

CreateContest.messages = ['CreateContest', ...Layout.messages];

export default CreateContest;

export async function getServerSideProps() {
  const messages = await getLocaleMessages('es', CreateContest.messages);

  return {
    props: {
      messages
    }
  };
}
