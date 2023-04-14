import { type ReactElement, useRef, useState, type SyntheticEvent, BaseSyntheticEvent } from 'react';
import { useTranslations } from 'next-intl';
import Layout from '@/layout';
import { getLocaleMessages } from '@/utils/messages';
import { api } from '@/utils/api';
import InputText from '@/components/ui-component/InputText';
import Select from '@/components/ui-component/Select';
import Button from '@/components/ui-component/Button';
import TextFieldWithTitle from '@/components/ui-component/TextFieldWithTitle';
import { TextField } from '@mui/material';
import AutocompleteWithTitle from '@/components/ui-component/AutocompleteWithTitle';
import { type AutocompleteRenderInputParams } from '@mui/material';
import { faFileLines } from '@fortawesome/free-solid-svg-icons';
import 'react-quill/dist/quill.snow.css';
import SimpleTextInput from '@/components/ui-component/SimpleTextInput';

const CreateIdea = ({}) => {
  const t = useTranslations('CreateIdea');

  const { data: categoryData } = api.category.getAll.useQuery();
  const { data: languageData } = api.language.getAll.useQuery();
  const { data: tagData } = api.tag.getAll.useQuery();
  const { data: usersData } = api.users.getAll.useQuery();

  const createIdeaMutation = api.ideas.create.useMutation();

  interface OptionsProps {
    value: string | null;
    text: string;
  }

  const categories: OptionsProps[] =
    categoryData?.reduce(
      (acc, item) => {
        return [...acc, { value: item.id, text: item.name }];
      },
      [{ value: null, text: t('category.description') }] as OptionsProps[]
    ) ?? [];

  const languages: OptionsProps[] =
    languageData?.reduce(
      (acc, item) => {
        return [...acc, { value: item.id, text: item.name }];
      },
      [{ value: null, text: t('language.description') }] as OptionsProps[]
    ) ?? [];

  const textTitle = useRef<HTMLInputElement>(null);
  const [description, setDescription] = useState('');
  const categoryName = useRef<HTMLSelectElement>(null);
  const languageName = useRef<HTMLSelectElement>(null);

  const [image, setImage] = useState<File[]>([]);

  const [autoCompleteValueTag, setAutoCompleteValueTag] = useState([] as string[]);
  const [autoCompleteValueAuthor, setAutoCompleteValueAuthor] = useState([] as string[]);

  const createIdea = async (extraParams?: { state: string }) => {

    let imageUrl = "";

    if(image){
      const formData = new FormData();
      image.map((fl) => {
        formData.append("file", fl);
      })

      const response = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      })
      .then((res) => res.json());
      
      if(response.url && Array.isArray(response.url) && response.url.length > 0){
        imageUrl = response.url[0]
      }
    }

    createIdeaMutation.mutate({
      categoryId: categoryName.current?.value!,
      title: textTitle.current?.value!,
      description: description,
      languageId: languageName.current?.value!,
      tags: autoCompleteValueTag,
      authors: autoCompleteValueAuthor,
      image: imageUrl,
      ...extraParams
    });

    alert("ya ta")
  };

  const advice = (
    <p>
      {t('advice.paraph_1')}<br/><br/>
      <b>{t('advice.strong')} </b> {t('advice.paraph_2')}
    </p>
  );
  console.log(image)
  
  const onFileUpload = async (e: BaseSyntheticEvent) => {
    const value = e.target.files as FileList;

    if (!value) return;

    const fileList = Array.from(value)
    setImage(fileList)
  }

  return (
    <>
      <div className="w-4/6 bg-white px-5 pb-10 shadow shadow-gray-400">
        <InputText
          label={t('title.title')}
          required={true}
          id="create-idea-title"
          ref={textTitle}
          className="rounded-md border-2 px-4 py-2 focus:outline-none"
          type="search"
          placeholder={t('title.description')}
          subtitle={t('title.subtitle')}
        />
        <SimpleTextInput
          label={t('body.title')}
          required={true}
          theme="snow"
          changeText={(txt) => setDescription(txt)}
          textValue={description}
          placeholder={t('body.description')}
          selectorContainer={t('body.description')}
          subtitle={t('body.subtitle')}
        />
        <TextFieldWithTitle
          label={t('addImage.title')}
          required={false}
          id="input-file-image-idea"
          subtitle={t('addImage.subtitle')}
          type={'file'}
          onChange={onFileUpload}
          fileNames={image.reduce(((acc, item) => {return acc + item.name}), " ")}
        />
        <Select
          label={t('category.title')}
          required={true}
          ref={categoryName}
          className="rounded-md border-2 px-4 py-2 focus:outline-none"
          id="Category-select"
          options={categories}
          subtitle={t('category.subtitle')}
        />
        <Select
          label={t('language.title')}
          required={true}
          ref={languageName}
          className="rounded-md border-2 px-4 py-2 focus:outline-none "
          id="Category-select"
          options={languages}
          containerClassName="border-b"
          subtitle={t('language.subtitle')}
        />
        <AutocompleteWithTitle
          label={t('tags.title')}
          required={false}
          id="tags-of-ideas"
          freeSolo={true}
          value={autoCompleteValueTag}
          onChange={(event: SyntheticEvent, value: string | string[] | null) => {
            setAutoCompleteValueTag(value as string[]);
          }}
          multiple={true}
          options={tagData?.map((option) => option.name) ?? []}
          renderInput={(params: AutocompleteRenderInputParams) => <TextField {...params} label={t('tags.description')} />}
          subtitle={t('tags.subtitle')}
        />
        
        <TextFieldWithTitle
          label={t('addImage.title')}
          required={false}
          id="input-file-image-idea"
          subtitle={t('addImage.subtitle')}
          type={'file'}
          onChange={onFileUpload}
          fileNames={image.reduce(((acc, item) => {return acc + item.name}), " ")}
        />

        <div className="mb-2 border-b">
          <AutocompleteWithTitle
            label={t('users.title')}
            id="authors-of-ideas"
            freeSolo={false}
            value={autoCompleteValueAuthor}
            onChange={(event: SyntheticEvent, value: string | string[] | null) => {
              setAutoCompleteValueAuthor(value as string[]);
            }}
            multiple={true}
            options={usersData?.map((option) => option.email!) ?? []}
            renderInput={(params: AutocompleteRenderInputParams) => <TextField {...params} label={t('users.description')} />}
            containerClassName=""
            subtitle={t('users.subtitle')}
            advice={advice}
          />
        </div>
        <div className="flex flex-1 flex-row items-end">
          <Button classButton='bg-white text-stone-950' iconLeft={faFileLines} label={t('save_draft')} onClick={() => createIdea({ state: 'DRAFT' })} />

          <div className="flex flex-1 flex-col items-end">
            <Button classButton='w-56 text-white' label={t('send_idea')} onClick={() => createIdea({ state: 'PUBLISHED' })} />
          </div>
        </div>
      </div>
    </>
  );
};

// 1. getLayout, this defines the type of layout to use: main,minimal,noauth
CreateIdea.getLayout = function getLayout(page: ReactElement) {
  return <Layout>{page}</Layout>;
};

// 2. messages, this is an array that defines the available list of namespaces for fetching messages
CreateIdea.messages = ['CreateIdea', ...Layout.messages];

export default CreateIdea;

// 3. getStaticProps, this allows us to provide props from the server
// these props MUST be serializable, and are used to generate a static page
// examples of this could be provide an idea data from database for the view page,
// which will make the page static and cacheable
// messages are a good prop to pass through this function too.

export async function getServerSideProps() {
  const messages = await getLocaleMessages('en', CreateIdea.messages);

  return {
    props: {
      messages
    }
  };
}
