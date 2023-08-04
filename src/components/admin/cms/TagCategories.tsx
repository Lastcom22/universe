/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
import AutocompleteWithTitle, { type AutocompleteInput } from '@/components/ui-component/AutocompleteWithTitle';
import useLocalizeOrDefault from '@/hooks/useLocalizeOrDefault';
import { type AutocompleteRenderInputParams, TextField } from '@mui/material';
import type { Language, PageRepositoryCategory, RepositoryCategoryToTranslation } from '@prisma/client';
import { type SyntheticEvent, useState, useEffect } from 'react';

type TranslatedCategory = RepositoryCategoryToTranslation & { lang: Language };
export type FullRepositoryCategory = PageRepositoryCategory & { translations: TranslatedCategory[] };

const TagCategories = ({
  categories,
  selectedCategories,
  t,
  updateCategories
}: {
  categories: FullRepositoryCategory[];
  selectedCategories: AutocompleteInput[];
  t: (str: string) => string;
  updateCategories: (selected: AutocompleteInput[]) => void;
}) => {
  const getLocale = useLocalizeOrDefault();

  const [value, setValue] = useState<AutocompleteInput[]>(selectedCategories);

  useEffect(() => {
    updateCategories(value);
  }, [updateCategories, value]);

  return (
    <>
      <AutocompleteWithTitle
        id="tag-categories-select"
        multiple={true}
        onChange={(event: SyntheticEvent, value: (string | AutocompleteInput) | (string | AutocompleteInput)[] | null) => {
          setValue(value as AutocompleteInput[]);
        }}
        title={t("tag-categories-select")}
        renderInput={(params: AutocompleteRenderInputParams) => <TextField {...params} label={t('category.description')} />}
        value={value}
        onDelete={(val) => setValue((prev) => prev.filter((it) => it.id !== val.id))}
        options={categories.map((cat) => {
          return {
            id: cat.id,
            label: getLocale<TranslatedCategory>(cat)?.title
          };
        })}
      />
    </>
  );
};

export default TagCategories;
