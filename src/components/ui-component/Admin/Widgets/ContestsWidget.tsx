
import Loader from '@/components/ui-component/Loader';
import SelectWithTitle from '@/components/ui-component/SelectWithTitle';
import { type ContestContent } from '@/components/ui-component/Widgets/Contests';
import { api } from '@/utils/api';
import { type Prisma } from '@prisma/client';
import { useTranslations } from 'next-intl';
import { useEffect, useState } from 'react';
import withLanguage, { type WithLanguageProps } from '@/hof/withLanguage';

const ContestsWidget = ({ content, updateFn, getLanguageId }: { content: Prisma.JsonValue; updateFn: (content: Prisma.JsonValue) => void } & WithLanguageProps) => {
  const { data, isLoading } = api.contest.getAll.useQuery();
  const [selected, setSelected] = useState<string>((content as unknown as ContestContent).contestId ?? '');
  const t = useTranslations('AdminCms');
  const language = getLanguageId();

  useEffect(() => {
    if (selected.length) updateFn({ contestId: selected });
  }, [updateFn, selected])

  if (isLoading) {
    return <Loader />;
  }

  return (
    <>
      <SelectWithTitle
        label={t('select_contest_label')}
        options={data?.map((contest) => ({
          value: contest.id,
          text: contest.contestInfo.find((x) => x.languageId === language)?.title || contest.contestInfo[0]?.title || 'Título no disponible'
        })) ?? []}        
        onChange={(val) => setSelected(val)}
        value={selected}
        id="contest-select-widget"
      />      
    </>
  );
};

export default withLanguage(ContestsWidget);
