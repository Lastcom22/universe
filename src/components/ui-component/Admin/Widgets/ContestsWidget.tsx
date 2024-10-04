import Loader from '@/components/ui-component/Loader';
import SelectWithTitle from '@/components/ui-component/SelectWithTitle';
import { api } from '@/utils/api';
import { type Prisma } from '@prisma/client';
import { useTranslations } from 'next-intl';
import { useEffect, useState } from 'react';
import withLanguage, { type WithLanguageProps } from '@/hof/withLanguage';

export type dataContestWidget = {
  contestId: string;
};

const ContestsWidget = ({
  content,
  updateFn,
  getLanguageId
}: { content: dataContestWidget; updateFn: (content: Prisma.JsonValue) => void } & WithLanguageProps) => {
  const { data, isLoading } = api.contest.getAll.useQuery();
  const [selected, setSelected] = useState<dataContestWidget>(content);
  const t = useTranslations('AdminCms');
  const language = getLanguageId();

  useEffect(() => {
    if (selected) updateFn(selected);
  }, [updateFn, selected]);

  if (isLoading) {
    return <Loader />;
  }

  const Onchange = (val: string) => {
    setSelected({ contestId: val });
  };

  return (
    <>
      <SelectWithTitle
        label={t('select_contest_label')}
        options={
          data?.contest.map((contest) => ({
            value: contest.id,
            text:
              contest.contestInfo.find((x) => x.languageId === language)?.title || contest.contestInfo[0]?.title || 'Título no disponible'
          })) ?? []
        }
        onChange={(val) => Onchange(val)}
        value={selected.contestId ?? ''}
        id="contest-select-widget"
      />
    </>
  );
};

export default withLanguage(ContestsWidget);
