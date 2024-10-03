/* eslint-disable @typescript-eslint/no-non-null-assertion */

import { type AutocompleteInput } from '@/components/ui-component/AutocompleteWithTitle';
import type { Language, PageItemToTranslation, PageRepositoryItem, PageRepositoryItemCategory } from '@prisma/client';

export const getUpdatedCategories = (selected: AutocompleteInput[], categories: PageRepositoryItemCategory[]) => {
  return [
    ...selected.reduce((acc, it) => {
      if (categories.map((ct) => ct.categoryId).includes(it.id)) return acc;
      return [...acc, { id: it.id, action: 'ADD' }];
    }, [] as { id: string; action: string }[]),
    ...categories.filter((ct) => !selected.map((it) => it.id).includes(ct.categoryId)).map((ct) => ({ id: ct.categoryId, action: 'DEL' }))
  ];
};

export const extractValueOrDefault = (
  row:
    | (PageRepositoryItem & { translations: (PageItemToTranslation & { lang: Language })[]; categories: PageRepositoryItemCategory[] })
    | undefined,
  field: string,
  defaultVal: { [key: string]: string }
) => {
  if (!row || !row.translations[0]!.hasOwnProperty(field)) {
    return defaultVal;
  }
  return row?.translations.reduce(
    (acc, it) => ({ ...acc, [it.lang.abbreviation]: (it as unknown as { [key: string]: string })[field]! }),
    {} as { [key: string]: string | null }
  );
};
