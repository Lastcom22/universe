import { useTranslations } from 'next-intl';
import IdeaComponent from '@/components/ui-component/Idea';
import { api } from '@/utils/api';
import { type WidgetType } from '@/components/widgets';
import { type EdgeConfig } from '@/types/edge_config';
import { env } from '@/env.mjs';

export interface FeaturedContent {
  ids: {
    id: string;
    label: string;
  }[];
}

const FeaturedIdeas = ({ widget, setting }: { widget: WidgetType & { content: FeaturedContent }; setting: EdgeConfig }) => {
  const t = useTranslations('Home');
  const IsBpd = env.NEXT_PUBLIC_CONFIG_CLIENT === 'universe_bpd';

  const isMobile = window.innerWidth < 768;

  const { data } = api.ideas.getAll.useQuery({
    filters: {
      id: { in: widget?.content?.ids?.map((idea) => idea.id) }
    }
  });

  if (!data) {
    return <></>;
  }
  const [ideas, total] = data;

  return (
    <div className="mx-auto mb-10 max-w-6xl max-sm:p-3">
      <h2 className={`mb-5 border-b pb-5 ${IsBpd ? 'text-[#00558c]' : ''}`}>{t('featured_ideas_header')}</h2>
      <div
        className={`${
          total === 1
            ? 'grid w-full grid-cols-1 gap-x-4 gap-y-12'
            : 'grid w-full grid-cols-1 gap-x-4 gap-y-12 p-3 sm:grid-cols-2 sm:p-0 lg:grid-cols-4 lg:p-0'
        }`}
      >
        {ideas.map((idea) => {
          return <IdeaComponent featured fullWidth={total === 1 && !isMobile} key={`idea-${idea.id}`} idea={idea} settings={setting} />;
        })}
      </div>
    </div>
  );
};

export default FeaturedIdeas;
