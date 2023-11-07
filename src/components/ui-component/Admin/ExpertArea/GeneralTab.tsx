/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable @typescript-eslint/no-non-null-assertion */
/* eslint-disable react-hooks/exhaustive-deps */
import { useTranslations } from 'next-intl';
import { type FullIdea } from './RevisionModal';
import { api } from '@/utils/api';
import { useEffect, useState, useCallback, type SyntheticEvent } from 'react';
import { Typography, TextField, type AutocompleteRenderInputParams } from '@mui/material';
import { Button } from '@mui/material';
import Loader from '@/components/ui-component/Loader';
import AutocompleteWithTitleFreesolo from '@/components/ui-component/AutocompleteWithTitleFreesolo';
import { TextareaAutosize } from '@mui/material';
import SelectWithTitle from '@/components/ui-component/SelectWithTitle';

const GeneralTab = ({ idea, updateIdea }: { idea: FullIdea; updateIdea: (idea: FullIdea) => void }) => {
  const t = useTranslations('AdminExpertArea');

  const { data: tagData } = api.tag.getAll.useQuery();
  const { data: categories, isLoading: isLoadingCategories } = api.category.getAll.useQuery();
  const { data: lifeCycleData, isLoading: isLoadingLifeCycle } = api.lifeCycle.getAll.useQuery();
  const update = api.ideas.update.useMutation();

  const [toAddTags, setToAddTags] = useState<string[]>([]);
  const [deletedTags, setDeletedTags] = useState<string[]>([]);
  const [autoCompleteValueTag, setAutoCompleteValueTag] = useState(idea.tags.map((x) => x.name) ?? []);
  console.log({ toAddTags, deletedTags })
  const [category, setCategory] = useState(idea?.categoryId ?? '');
  const [lifeCycle, setLifeCycle] = useState(idea.statusId ?? '');
  const [loading, setLoading] = useState(false);

  const addTag = useCallback((val: string | string[]) => {
    const newTags = !Array.isArray(val) ? [val] : val;
    setToAddTags(newTags);
    setAutoCompleteValueTag(newTags);
  }, []);

  const deleteTag = useCallback((val: string) => {
    setDeletedTags((prev) => [...prev, val]);
    setAutoCompleteValueTag((autoCompleteValue) => autoCompleteValue.filter((filterTag) => val !== filterTag));
  }, []);

  useEffect(() => {
    setCategory(idea?.categoryId ?? '');
  }, [idea]);

  const doSave = () => {
    setLoading(true);
    update
      .mutateAsync({
        id: idea.id,
        statusId: lifeCycle,
        categoryId: category,
        createdById: idea.createdById
      })
      .then(() => {
        updateIdea({
          ...idea,
          statusId: lifeCycle,
          status: lifeCycleData!.find((lcd) => lcd.id === lifeCycle)!,
          categoryId: category,
          category: categories!.find((ct) => ct.id === category)!
        });
      })
      .catch((err) => {
        console.log(err);
      })
      .finally(() => {
        setLoading(false);
      });
  };

  return (
    <div>
      <h2>{t('modify')}</h2>
      <div className="flex">
        <div className="w-1/2 pr-4">
          {!isLoadingCategories && (
            <div>
              <SelectWithTitle
                containerClassName="mb-0"
                id="select-category"
                value={category}
                options={categories?.map((c) => ({ text: c.name, value: c.id })) ?? []}
                label={t('category')}
                className="mt-2 text-xs"
                onChange={(val) => setCategory(val)}
              />
              <Typography variant="caption" display="block" className="mt-2 text-xs" gutterBottom>
                {t("general_module.description-Categories")}
              </Typography>
            </div>
          )}
        </div>
        <div className="w-1/2 pl-4">
          {!isLoadingLifeCycle && (
            <>
              <SelectWithTitle
                containerClassName="mb-0 text-xs"
                id="select-status"
                value={lifeCycle}
                onChange={(val) => setLifeCycle(val)}
                options={lifeCycleData?.map((lc) => ({ text: lc.name, value: lc.id })) ?? []}
                label={t('status')}
              />
              <Typography variant="caption" display="block" gutterBottom className="text-xs">
                {t("general_module.description-status")}
              </Typography>
            </>
          )}
        </div>
      </div>
      <div className="mb-4 flex">
        <div className="w-1/2 mt-5 pr-4">
          <Typography variant="subtitle1">{t("general_module.comment")}</Typography>
          <TextareaAutosize
            placeholder={t("general_module.placeholderComment")}
            className="min-h-66 w-full border border-solid border-gray-300 p-4"
          />
          <Typography variant="caption" display="block" gutterBottom>
            {t("general_module.descriptionComment")}
          </Typography>
        </div>
        <div className="w-1/2 pl-4">
          <AutocompleteWithTitleFreesolo
            title={t("general_module.tags")}
            required={false}
            id="tags-of-ideas"
            value={autoCompleteValueTag ?? []}
            onChange={(event: SyntheticEvent, value: string | string[] | null) => {
              addTag(value as string[]);
            }}
            onDelete={deleteTag}
            multiple={true}
            options={tagData?.map((option) => option.name) ?? []}
            renderInput={(params: AutocompleteRenderInputParams) => <TextField {...params} title={t("general_module.descriptionTags")} />}
            subtitle={t("general_module.subtitleTags")}
          />
        </div>
      </div>
      <div className="mb-4 w-full">
        <Typography variant="subtitle1">{t("general_module.extrafield")}</Typography>
        <TextField fullWidth label="fullWidth" id="fullWidth" required />
      </div>
      {loading && <Loader />}
      <Button disabled={loading} className="btn-bo" onClick={doSave}>{t('save')}</Button>
    </div>
  );
};
export default GeneralTab;
