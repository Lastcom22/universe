/* eslint-disable @typescript-eslint/no-non-null-assertion */
import PresentContestComponent from '../../Contest/PresentContestComponent';
import { api } from '@/utils/api';
import Loader from '../../Loader';
import { type WidgetType } from '@/components/widgets';
import { type Prisma } from '@prisma/client';
import { useTranslations } from 'next-intl';
import { env } from '@/env.mjs';

export interface ContestContent {
  contestId: string;
}

const Contests = ({ widget, config }: { widget: WidgetType & { content: Prisma.JsonValue }; config: { getLanguageId: () => string } }) => {
  const { data, isLoading } = api.contest.getAll.useQuery({
    filters: { OR: [{ id: (widget.content as unknown as ContestContent).contestId }] }
  });

  const IsBpd = env.NEXT_PUBLIC_CONFIG_CLIENT === 'universe_bpd';

  const t = useTranslations('Home');
  const contest = data?.contest.length ? data.contest[0] : undefined;
  const now = new Date();

  const widgetVialibity = contest && contest.startDate <= now && contest.endDate >= now;

  if (!widgetVialibity) return <></>;

  if (isLoading) {
    return <Loader />;
  }

  return (
    <div className="container mx-auto max-w-6xl items-center justify-center gap-12 py-16 max-sm:px-4">
      <h2 className={`my-6 max-sm:mx-2 ${IsBpd ? 'text-[#00558c]' : ''}`}>{t('contestActive')}</h2>
      {data && (
        <PresentContestComponent
          key={`contest-${contest?.id ?? 0}`}
          contest={contest}
          oneColumn={true}
          getLanguageId={config.getLanguageId}
        />
      )}
    </div>
  );
};

export default Contests;
