import AutocompleteWithTitle from '@/components/ui-component/AutocompleteWithTitle';
import { TextField } from '@mui/material';
import { useTranslations } from 'next-intl';
import { type SyntheticEvent, useEffect, useState } from 'react';
import { type AutocompleteInput } from '@/components/ui-component/AutocompleteWithTitle/index';
import IdeaComponent from '@/components/ui-component/Idea';
import { type EdgeConfig } from '@/types/edge_config';
import { api } from '@/utils/api';

type FilterType = {
  AND?: Array<{
    OR?: Array<{ title?: { contains: string; mode: 'insensitive' } } | { description?: { contains: string; mode: 'insensitive' } }>;
  }>;
};

const SpotlightWidget = ({
  content,
  setting,
  updateFn
}: {
  setting: EdgeConfig;
  content: { ids: AutocompleteInput[] };
  updateFn: (content: { ids: AutocompleteInput[] }) => void;
}) => {
  const [filters, setFilters] = useState<FilterType>({ AND: [] });
  const { data, isLoading } = api.ideas.getAll.useQuery({ filters: filters, take: 2 });

  const [selected, setSelected] = useState(content?.ids ?? []);
  const t = useTranslations('AdminCms');

  const [format, setFormat] = useState({ ids: selected });

  useEffect(() => {
    setFormat({ ids: selected });
  }, [selected]);

  useEffect(() => {
    if (selected.length) updateFn(format);
  }, [updateFn, format, selected]);

  const handleChangeFilter = (event: SyntheticEvent, value: string) => {
    const newFilters: FilterType = { AND: [] };

    if (value.trim() !== '') {
      const searchCondition = {
        OR: [
          { title: { contains: value, mode: 'insensitive' as const } },
          { description: { contains: value, mode: 'insensitive' as const } }
        ]
      };

      newFilters.AND?.push(searchCondition);
    }

    setFilters(newFilters);
  };

  return (
    <>
      <AutocompleteWithTitle
        multiple
        loading={isLoading}
        options={
          selected.length < 4
            ? data?.[0]
                ?.map((idea) => ({ id: idea.id, label: idea.title ?? '' }))
                .filter((idea) => !selected.find((s) => s.id === idea.id)) ?? []
            : []
        }
        title={t('select_spotlight_label')}
        onChange={(e, val) => setSelected(val as AutocompleteInput[])}
        onInputChange={handleChangeFilter}
        onDelete={(value) => {
          setSelected((oldVal) => oldVal.filter((it) => it.id !== value.id));
        }}
        value={selected}
        renderInput={(params) => <TextField {...params} label={t('select_spotlight_max_label')} />}
        id="contest-select-widget"
      />
      <>
        <div className="my-9 grid w-full grid-cols-1 gap-x-4 gap-y-12 p-3 sm:grid-cols-2 sm:p-0 lg:grid-cols-4 lg:p-0">
          {selected.map((item) => {
            const idea = data?.[0]?.find((i) => i.id === item.id);
            if (!idea) return null;
            return <IdeaComponent key={idea.id} idea={idea} settings={setting} />;
          })}
        </div>
      </>
    </>
  );
};

export default SpotlightWidget;
