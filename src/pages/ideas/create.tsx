import { type ReactElement, useRef } from 'react';
import Layout from '@/layout';
import { getLocaleMessages } from '@/utils/messages';
import { api } from '@/utils/api';
import InputText from '@/components/ui-component/InputText';
import Select from '@/components/ui-component/Select';
// import { useTranslations } from 'next-intl';

const CreateIdea = ({}) => {
  // const t = useTranslations('IdeaCreate');
  const { data: categoryData, isLoading: categoryIsLoading } = api.category.getAll.useQuery();
  const createIdea = api.ideas.create.useMutation();
  interface OptionsProps {
    value: string;
    text: string;
  }

  const categories: OptionsProps[] =
    categoryData?.reduce((acc, item) => {
      return [...acc, { value: item.id, text: item.name }];
    }, [] as OptionsProps[]) ?? [];

  const textTitle = useRef<HTMLInputElement>(null);
  const categoryName = useRef<HTMLSelectElement>(null);

  return (
    <>
      <form
        className="flex gap-2"
        onSubmit={(event) => {
          createIdea.mutate({
            categoryId: categoryName.current?.value!,
            title: textTitle.current?.value!,
            description: (document.getElementById('b') as HTMLInputElement).value
          });
        }}
      >
        <InputText
          id="create-idea-title"
          ref={textTitle}
          className="my-0 p-3"
          containerClassName="my-0 flex-1"
          type="search"
          placeholder="Your message..."
        />
        <textarea id="b" className="rounded-md border-2 px-4 py-2 focus:outline-none" placeholder="Your message..." />
        <Select ref={categoryName} className="my-0 p-3" containerClassName="my-0 flex-1" id="category-select" options={categories} />
        <button type="submit" className="rounded-md border-2 border-zinc-800 p-2 focus:outline-none">
          Submit
        </button>
      </form>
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
