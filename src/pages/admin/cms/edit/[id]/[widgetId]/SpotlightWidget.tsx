import AutocompleteWithTitle from '@/components/ui-component/AutocompleteWithTitle';
import Button from '@/components/ui-component/Button';
import Loader from '@/components/ui-component/Loader';
import SelectWithTitle from '@/components/ui-component/SelectWithTitle';
import { api } from '@/utils/api';
import { AutocompleteRenderInputParams, TextField } from '@mui/material';
import { useTranslations } from 'next-intl';
import { useState } from 'react';
import { type AutocompleteInput } from '@/components/ui-component/AutocompleteWithTitle/index';
import IdeaComponent from '@/components/ui-component/Idea';

const SpotlightWidget = ({ content, updateFn }: { content: any; updateFn: (content: any) => void }) => {
  const { data, isLoading } = api.ideas.getAll.useQuery();
  const { data: lifeCycleGroupData, isLoading: lifeCycleGroupIsLoading } = api.lifeCycleGroup.getAll.useQuery();

  const [selected, setSelected] = useState<AutocompleteInput[]>([]);
  const t = useTranslations('AdminCms');

  if (isLoading) {
    return <Loader />;
  }
  const [ideas, total] = data;
  return (
    <>
      <AutocompleteWithTitle
        multiple
        options={
          selected.length < 4
            ? ideas.map((idea) => ({ id: idea.id, label: idea.id })).filter((idea) => !selected.find((s) => s.id === idea.id))
            : []
        }
        title={t('select_spotlight_label')}
        onChange={(e, val) => setSelected(val as AutocompleteInput[])}
        value={selected}
        renderInput={(params: AutocompleteRenderInputParams) => <TextField {...params} label={t('select_spotlight_max_label')} />}
        id="contest-select-widget"
      />
      <div className="grid w-full grid-cols-4 gap-x-4 gap-y-12">
        {selected.map((item) => {
          const idea = ideas.find((i) => i.id === item.id);
          return <IdeaComponent key={idea.id} idea={idea} lifeCycleGroup={lifeCycleGroupData} />;
        })}
      </div>
      <Button
        primary
        label={t('update_btn')}
        onClick={() => {
          if (selected.length) updateFn({ ids: selected });
        }}
      />
    </>
  );
};

export default SpotlightWidget;
