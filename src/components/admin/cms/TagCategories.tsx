import AutocompleteWithTitle, { AutocompleteInput } from '@/components/ui-component/AutocompleteWithTitle';
import useLocalizeOrDefault from '@/hooks/useLocalizeOrDefault';
import { AutocompleteRenderInputParams, TextField } from '@mui/material';
import { Language, PageRepositoryCategory, RepositoryCategories, RepositoryCategoryToTranslation } from '@prisma/client';
import { SyntheticEvent, useState } from 'react';

export type FullRepositoryCategory = (PageRepositoryCategory & { translations: (RepositoryCategoryToTranslation & { lang: Language })[] }) 

const TagCategories = ({
  categories,
  t
}: {
  categories: FullRepositoryCategory[];
  t: (str: string) => string
}) => {
  const getLocale = useLocalizeOrDefault();
  const [value, setValue] = useState<string[]>([]);

  return (
    <>
      <AutocompleteWithTitle
        id="tag-categories-select"
        multiple={true}
        onChange={(event: SyntheticEvent, value: (string | AutocompleteInput) | (string | AutocompleteInput)[] | null) => {
          setValue(value as AutocompleteInput[]);
        }}
        renderInput={(params: AutocompleteRenderInputParams) => <TextField {...params} label={t('category.description')} />}
        value={value}
        options={categories.map((cat) => {
          return {
            id: cat.id,
            label: (getLocale(cat) as RepositoryCategoryToTranslation).title
          };
        })}
      />
    </>
  );
};

export default TagCategories;
