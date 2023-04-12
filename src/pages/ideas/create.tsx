import { type ReactElement, useRef, useState } from 'react';
import { useTranslations } from 'next-intl';
import Layout from '@/layout';
import { getLocaleMessages } from '@/utils/messages';
import { api } from '@/utils/api';
import InputText from '@/components/ui-component/InputText';
import TextAreaWithTitle from '@/components/ui-component/TextAreaWithTitle';
import Select from '@/components/ui-component/Select';
import Button from '@/components/ui-component/Button';
import TextFields from '@/components/ui-component/TextField';
import { Autocomplete, TextField } from '@mui/material';
import useAutocomplete, { AutocompleteGetTagProps } from '@mui/base/useAutocomplete';

const CreateIdea = ({}) => {
  const t = useTranslations('CreateIdea');
  const { data: categoryData } = api.category.getAll.useQuery();
  const { data: languageData } = api.language.getAll.useQuery();
  const { data: tagData } = api.tag.getAll.useQuery();
  const { data: usersData } = api.users.getAll.useQuery();
  const createIdea = api.ideas.create.useMutation();
  interface OptionsProps {
    value: string|null;
    text: string;
  }

  const categories: OptionsProps[] =
    categoryData?.reduce((acc, item) => {
      return [...acc, { value: item.id, text: item.name }];
      //TODO JAIME AQUI
    }, [{value:null, text:t('category.Description')}] as OptionsProps[]) ?? [];

  const languages: OptionsProps[] =
    languageData?.reduce((acc, item) => {
      return [...acc, { value: item.id, text: item.name }];
    }, [{value:null, text:t('category.language')}] as OptionsProps[]) ?? [];
  
  const users: OptionsProps[] =
    usersData?.reduce((acc, item) => {
      return [...acc, { value: item.id, text: item.email! }];
    }, [{value:null, text:t('category.users')}] as OptionsProps[]) ?? [];

  const textTitle = useRef<HTMLInputElement>(null);
  const textArea = useRef<HTMLTextAreaElement>(null);
  const categoryName = useRef<HTMLSelectElement>(null);
  const languageName = useRef<HTMLSelectElement>(null);
  const autocompleteRef = useRef<HTMLInputElement>(null);
  const autocompleteAuthorsRef = useRef<HTMLInputElement>(null);

  const [autoCompleteValueTag, setAutoCompleteValueTag] = useState([] as string[]);
  const [autoCompleteValueAuthor, setAutoCompleteValueAuthor] = useState([] as string[]);


  return (
    <>
      <div className="w-4/6 bg-white px-5 pb-10 shadow shadow-gray-400">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            debugger;
            createIdea.mutate({
              categoryId: categoryName.current?.value!,
              title: textTitle.current?.value!,
              description: textArea.current?.value!,
              languageId: languageName.current?.value!,
              tags: autoCompleteValueTag,
              authors: autoCompleteValueAuthor
            });
          }}
        >
          <InputText
            label={t('Title.Title')}
            required={true}
            id="create-idea-title"
            ref={textTitle}
            className="rounded-md border-2 px-4 py-2 focus:outline-none"
            type="search"
            placeholder={t('Title.Description')}
            subtitle={t('Title.Subtitle')}
          />
          <TextAreaWithTitle
            label={t('Body.Title')}
            required={true}
            id="create-idea-describe"
            ref={textArea}
            className="rounded-md border-2 px-4 py-2 focus:outline-none"
            placeholder={t('Body.Description')}
            subtitle={t('Body.Subtitle')}
          />
          <TextFields
            label={t('addImage.Title')}
            required={false}
            id="b"
            ButtonText={t('addImage.Description')}
            subtitle={t('addImage.Subtitle')}
          />
          <Select
            label={t('category.Title')}
            required={true}
            ref={categoryName}
            className="rounded-md border-2 px-4 py-2 focus:outline-none"
            id="category-select"
            options={categories}
            subtitle={t('category.Subtitle')}
          />
          <Select className=""
          label={t('category2.Title')}
          required={true}
            ref={languageName}
            className="rounded-md border-2 px-4 py-2 focus:outline-none"
            id="category-select"
            options={languages}
            subtitle={t('category2.Subtitle')}
          />
          <Autocomplete
            id="tags-of-ideas"
            freeSolo
            ref={autocompleteRef}
            onChange={(event, value) => {
              setAutoCompleteValueTag(value);}}
            multiple={true}
            options={tagData?.map((option) => option.name) ?? []}
            renderInput={(params) => <TextField {...params} label="Etiqueta - traducir" />}
          />
          <Autocomplete
            id="authors-of-ideas"
            ref={autocompleteAuthorsRef}
            onChange={(event, value) => {
              setAutoCompleteValueAuthor(value);}}
            multiple={true}
            options={usersData?.map((option) =>  option.email! ) ?? []}
            renderInput={(params) => <TextField {...params} label="Usuarios - traducir" />}
          />
          <Button label={t('send_idea')} />
        </form>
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
