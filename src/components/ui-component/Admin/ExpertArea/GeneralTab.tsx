/* eslint-disable @typescript-eslint/no-unsafe-argument */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable @typescript-eslint/no-non-null-assertion */
/* eslint-disable react-hooks/exhaustive-deps */
import { useTranslations } from 'next-intl';
import { type FullIdea } from './RevisionModal';
import { api } from '@/utils/api';
import { useEffect, useState, useCallback, type SyntheticEvent } from 'react';
import { Typography, CircularProgress, TextField, type AutocompleteRenderInputParams } from '@mui/material';
import Button from '@/components/ui-component/Button';
import AutocompleteWithTitleFreesolo from '@/components/ui-component/AutocompleteWithTitleFreesolo';
import { TextareaAutosize } from '@mui/material';
import withNotification, { type WithNotificationProps } from '@/hof/withNotification';
import SelectWithTitle, { type SelectInput } from '@/components/ui-component/SelectWithTitle';
import { ExtraFieldType, type IdeaType } from '@prisma/client';
import ExtraFieldDisplay from '../../ExtraFieldDisplay';
import { env } from '@/env.mjs';
import InputTypeIdea from '../../InputTypeIdea/TypeIdea';
import ExtraFieldUpdateRepsol from '@/components/idea/ExtraFieldsUpdateRepsol';

interface ExtraFields {
  ideaExtraFieldId: string;
  value: string;
  type: ExtraFieldType;
  ideaId: string;
  id: string;
}

const GeneralTab = ({
  idea,
  refetchIdea,
  sendNotifications
}: {
  idea: FullIdea;
  refetchIdea: () => Promise<void>;
} & WithNotificationProps) => {
  const t = useTranslations('AdminExpertArea');
  const { data: tagToIdea } = api.tagToIdea.getAll.useQuery();
  const { data: ideaExtraFields } = api.ideaExtraField.getAll.useQuery();
  const { data: valuesExtraFromIdeas } = api.valueExtraField.getFromIdea.useQuery({ ideaId: idea.id });
  const { data: tagData, isLoading: tagLoading } = api.tag.getAll.useQuery();
  const { data: categoryData, isLoading: isLoadingCategories } = api.category.getAll.useQuery({
    idContest: idea.ideaToContest?.[0]?.contestId,
    idRoom: idea.roomId ?? undefined
  });
  const { data: lifeCycleData, isLoading: isLoadingLifeCycle } = api.lifeCycle.getAll.useQuery();
  const update = api.ideas.update.useMutation();

  //settings
  const isRepsol = env.NEXT_PUBLIC_CONFIG_CLIENT === 'universe_repsol';

  const [toAddTags, setToAddTags] = useState<string[]>([]);
  const [deletedTags, setDeletedTags] = useState<string[]>([]);
  const [autoCompleteValueTag, setAutoCompleteValueTag] = useState(idea.tags.map((x) => x.name) ?? []);
  const [category, setCategory] = useState(idea?.categoryId ?? '');
  const [tag, setTag] = useState(idea.tagId ?? '');
  const [ROI, setROI] = useState(idea.ROI ?? '');
  const [type, setType] = useState<IdeaType>(idea.type);
  const [lifeCycle, setLifeCycle] = useState(idea.statusId ?? '');
  const [loading, setLoading] = useState(false);
  const [comment, setComment] = useState(idea.lifeCycleHistoric[0]?.comment ?? '');

  const [errorCurrent, setErrorCurrent] = useState(false);

  const [extraField, setExtraField] = useState<ExtraFields[]>([]);

  const categories: SelectInput[] =
    categoryData
      ?.filter((cat) => {
        if (idea.ideaToContest && idea.ideaToContest.length <= 0 && !idea.roomId && idea.categoryId !== cat.id) {
          return !cat.contestExclusive && !cat.roomExclusive;
        }
        return true;
      })
      .reduce((acc, item) => {
        return [...acc, { value: item.id, text: item.name }];
      }, [] as SelectInput[]) ?? [];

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

  useEffect(() => {
    if (valuesExtraFromIdeas) {
      setExtraField(
        valuesExtraFromIdeas?.map((val) => {
          return {
            ideaExtraFieldId: val.ideaExtraFieldId,
            id: val.id,
            ideaId: val.ideaId,
            value: val.value,
            type: ideaExtraFields?.find((item) => item.id === val.ideaExtraFieldId)?.type
          } as ExtraFields;
        })
      );
    }
  }, [valuesExtraFromIdeas, ideaExtraFields]);

  const doSave = () => {
    if (ROI && !isValidCurrency(ROI)) {
      setErrorCurrent(true);
      return;
    }
    setLoading(true);
    update
      .mutateAsync({
        id: idea.id,
        type,
        statusId: lifeCycle,
        categoryId: category,
        listToAddTags: toAddTags,
        tagId: tag,
        ROI: ROI,
        listToDeleteTags: deletedTags,
        createdById: idea.createdById,
        Comment: comment,
        listExtraFields: extraField.map((extra) => {
          return {
            id: extra.id,
            ideaExtraFieldId: extra.ideaExtraFieldId,
            ideaId: extra.ideaId,
            value: extra.type === ExtraFieldType.STRING ? extra.value : extra.value.toString()
          };
        })
      })
      .then(() => {
        sendNotifications();
        return refetchIdea();
      })
      .catch((err) => {
        console.log(err);
      })
      .finally(() => {
        setLoading(false);
        setErrorCurrent(false);
      });
  };

  const handleROIChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setROI(value);
  };

  const isValidCurrency = (value: string): boolean => {
    const currencyRegex = /^[0-9]\d*(((,\d{3}){1})?(\.\d{0,2})?)$/;
    return currencyRegex.test(value);
  };

  return (
    <div>
      <h2>{t('modify')}</h2>
      <div className="flex max-sm:flex-col">
        <div className="w-full sm:w-1/2 sm:pr-4">
          {!isLoadingCategories && (
            <div>
              <SelectWithTitle
                containerClassName="mb-0"
                id="select-category"
                value={category}
                options={categories}
                label={t('category')}
                className="mt-2 "
                onChange={(val) => setCategory(val)}
              />
              <Typography variant="caption" display="block" className="mt-2 text-xs" gutterBottom>
                {t('general_module.description-Categories')}
              </Typography>
            </div>
          )}
        </div>
        <div className="w-full sm:w-1/2 sm:pl-4">
          {!isLoadingLifeCycle && (
            <>
              <SelectWithTitle
                containerClassName="mb-0"
                id="select-status"
                className="mt-2 text-xs"
                value={lifeCycle}
                onChange={(val) => setLifeCycle(val)}
                options={lifeCycleData?.map((lc) => ({ text: lc.name, value: lc.id })) ?? []}
                label={t('status')}
              />
              <Typography variant="caption" display="block" gutterBottom className="text-xs">
                {t('general_module.description-status')}
              </Typography>
            </>
          )}
        </div>
      </div>
      <div className="mb-3 flex max-sm:flex-col">
        <div className="mt-5 w-full sm:w-1/2 sm:pr-4">
          <Typography variant="subtitle1">{t('general_module.comment')}</Typography>
          <TextareaAutosize
            placeholder={t('general_module.placeholderComment')}
            className="min-h-66 w-full border border-solid border-gray-300 p-4"
            value={comment}
            onChange={(e) => setComment(e.target.value)}
          />
          <Typography variant="caption" display="block" gutterBottom>
            {t('general_module.descriptionComment')}
          </Typography>
        </div>
        <div className="w-full sm:w-1/2 sm:pl-4">
          <AutocompleteWithTitleFreesolo
            title={t('general_module.tags')}
            required={false}
            id="tags-of-ideas"
            value={autoCompleteValueTag ?? []}
            onChange={(event: SyntheticEvent, value: string | string[] | null) => {
              addTag(value as string[]);
            }}
            onDelete={deleteTag}
            multiple={true}
            options={tagToIdea?.map((option) => option.name) ?? []}
            renderInput={(params: AutocompleteRenderInputParams) => <TextField {...params} title={t('general_module.descriptionTags')} />}
            subtitle={t('general_module.subtitleTags')}
          />
        </div>
      </div>

      <div className="item-center flex justify-center max-sm:flex-col">
        {!tagLoading && (
          <div className="w-full sm:mt-2.5 sm:w-1/2">
            <SelectWithTitle
              containerClassName="mb-0 "
              id="select-tag"
              value={tag}
              options={tagData?.map((c) => ({ text: c.name, value: c.id })) ?? []}
              label={t('general_module.Tag')}
              onChange={(val) => setTag(val)}
            />
            <Typography variant="caption" display="block" className="mt-2 text-xs" gutterBottom>
              {t('general_module.tagDesc')}
            </Typography>
          </div>
        )}
        <div className="w-full max-sm:my-3 sm:ml-8 sm:w-1/2">
          <Typography variant="subtitle1">{t('general_module.titleROI')}</Typography>
          <TextField error={errorCurrent} value={ROI} onChange={handleROIChange} fullWidth label="ROI" id="fullWidth" className="text-xs" />
          <Typography variant="caption" display="block" className="mt-2 text-xs" gutterBottom>
            {t('general_module.DecROI')}
          </Typography>
        </div>
      </div>

      <div>{isRepsol && <InputTypeIdea traslations="AdminExpertArea.type" setType={setType} value={type} />}</div>

      <div className="my-4 w-full">
        <div className="mb-2 border-b">
          {isRepsol ? (
            <ExtraFieldUpdateRepsol
              extraField={extraField}
              ideaExtraFields={ideaExtraFields}
              setExtraField={setExtraField}
              type={type}
              idea={idea}
            />
          ) : (
            ideaExtraFields?.map((extra) => {
              return (
                <ExtraFieldDisplay
                  options={extra.options ?? ''}
                  id={extra.id}
                  descripcion={extra.description}
                  key={`extraField-${extra.id}`}
                  type={extra.type}
                  title={extra.title}
                  require={extra.required}
                  onChange={(val) =>
                    setExtraField(
                      (prev) =>
                        [
                          ...prev.filter((it) => it.ideaExtraFieldId !== extra.id),
                          {
                            ideaExtraFieldId: extra.id,
                            id: valuesExtraFromIdeas?.find((item) => item.ideaExtraFieldId === extra.id)?.id,
                            ideaId: idea.id,
                            value: val as string,
                            type: extra.type === ExtraFieldType.STRING ? ExtraFieldType.STRING : ExtraFieldType.NUMBER
                          }
                        ] as ExtraFields[]
                    )
                  }
                  placeholder={extra.placeholder ?? ''}
                  value={extraField.find((it) => it.ideaExtraFieldId === extra.id)?.value ?? ''}
                />
              );
            })
          )}
        </div>
      </div>
      <div className="my-5 mt-8 flex justify-end">
        <Button disabled={loading} label={t('save')} onClick={doSave} />
      </div>
      {loading && (
        <div className="fixed left-0 top-0 z-50 flex h-full w-full items-center justify-center bg-black bg-opacity-25">
          <CircularProgress className="text-secondary" />
        </div>
      )}
    </div>
  );
};
export default withNotification(GeneralTab);
