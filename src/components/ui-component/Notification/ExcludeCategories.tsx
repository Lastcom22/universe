import { api } from '@/utils/api';
import AutocompleteWithTitle, { type AutocompleteInput } from '../AutocompleteWithTitle';
import { type SyntheticEvent, useMemo, useState, useCallback, type SetStateAction, type Dispatch } from 'react';
import { type AutocompleteRenderInputParams, TextField } from '@mui/material';
import { useTranslations } from 'next-intl';
import type { Category, Notification } from '@prisma/client';

type props = {
  notification: Notification & { excluded_categories: Category[] };
  setToAddCategories: Dispatch<SetStateAction<AutocompleteInput[]>>;
  setDeletedCategories: Dispatch<SetStateAction<AutocompleteInput[]>>;
};

const ExcludeCategories = ({ notification, setDeletedCategories, setToAddCategories }: props) => {
  const t = useTranslations('Notification');

  const { data: categoryData } = api.category.getAll.useQuery();

  const [autoCompleteValueCategory, setAutoCompleteValueCategory] = useState<AutocompleteInput[]>(
    notification?.excluded_categories?.map((x) => {
      return { id: x.id, label: x.name };
    })
  );

  const categoryOptions: AutocompleteInput[] = useMemo(() => {
    return (
      categoryData?.map((category) => {
        return { id: category.id, label: category.name };
      }) ?? []
    );
  }, [categoryData]);

  const deleteCategory = useCallback(
    (val: AutocompleteInput) => {
      setDeletedCategories((prev) => [...prev, val]);
      setAutoCompleteValueCategory((autoCompleteValue) => autoCompleteValue.filter((filterCategories) => val.id !== filterCategories.id));
    },
    [setDeletedCategories]
  );

  const addCategory = useCallback(
    (val: AutocompleteInput | AutocompleteInput[]) => {
      const newCategory = !Array.isArray(val) ? [val] : val;
      setToAddCategories(newCategory);
      setAutoCompleteValueCategory(newCategory);
    },
    [setToAddCategories]
  );

  return (
    <>
      <div className="mb-2 border-b">
        <AutocompleteWithTitle
          title={t('excluded_categories.title')}
          id="category-of-contest"
          value={autoCompleteValueCategory}
          onChange={(event: SyntheticEvent, value: (string | AutocompleteInput) | (string | AutocompleteInput)[] | null) => {
            addCategory(value as AutocompleteInput[]);
          }}
          onDelete={deleteCategory}
          isOptionEqualToValue={(props, value) => value.id === props.id}
          multiple={true}
          options={categoryOptions}
          renderInput={(params: AutocompleteRenderInputParams) => <TextField {...params} label={t('excluded_categories.description')} />}
          containerClassName=""
        />
      </div>
    </>
  );
};

export default ExcludeCategories;
