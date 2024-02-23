/* eslint-disable @typescript-eslint/no-unused-vars */
import AutocompleteWithTitle from '@/components/ui-component/AutocompleteWithTitle';
import Loader from '@/components/ui-component/Loader';
import { api } from '@/utils/api';
import { type AutocompleteRenderInputParams, TextField } from '@mui/material';
import { useTranslations } from 'next-intl';
import { useEffect, useState } from 'react';
import { type AutocompleteInput } from '@/components/ui-component/AutocompleteWithTitle/index';
import IdeaComponent from '@/components/ui-component/Idea';
import useLocalizeOrDefault from '@/hooks/useLocalizeOrDefault';
import type { Language, IdeaToLanguage } from '@prisma/client';
import {type EdgeConfig } from '@/types/edge_config';

const SpotlightWidget = ({
  content,
  setting,
  updateFn
}: {
  setting: EdgeConfig;
  content: { ids: AutocompleteInput[] };
  updateFn: (content: { ids: AutocompleteInput[] }) => void;
}) => {
  const { data, isLoading } = api.ideas.getAll.useQuery();
  const translate = useLocalizeOrDefault();

  const [selected, setSelected] = useState(content?.ids ?? []);
  const t = useTranslations('AdminCms');

  const [format, setFormat] = useState({ ids: selected });

  useEffect(() => {
    setFormat({ ids: selected });
  }, [selected]);

  useEffect(() => {
    if (selected.length) updateFn(format);
  }, [updateFn, format, selected]);

  if (isLoading) {
    return <Loader />;
  }
  if (!data) {
    return null;
  }
  const [ideas, _] = data;

  return (
    <>
      <AutocompleteWithTitle
        multiple
        options={
          selected.length < 4
            ? ideas
                .map((idea) => ({ id: idea.id, label: translate<IdeaToLanguage & { language: Language }>(idea).title }))
                .filter((idea) => !selected.find((s) => s.id === idea.id))
            : []
        }
        title={t('select_spotlight_label')}
        onChange={(e, val) => setSelected(val as AutocompleteInput[])}
        onDelete={(value) => {
          setSelected((oldVal) => oldVal.filter((it) => it.id !== value.id));
        }}
        value={selected}
        renderInput={(params: AutocompleteRenderInputParams) => <TextField {...params} label={t('select_spotlight_max_label')} />}
        id="contest-select-widget"
      />
      <>
        <div className="my-9 grid w-full grid-cols-1 gap-x-4 gap-y-12 p-3 sm:grid-cols-2 sm:p-0 lg:grid-cols-4 lg:p-0">
          {selected.map((item) => {
            const idea = ideas.find((i) => i.id === item.id);
            if (!idea) return null;
            return <IdeaComponent key={idea.id} idea={idea} settings={setting} />;
          })}
        </div>
      </>
    </>
  );
};

export default SpotlightWidget;
