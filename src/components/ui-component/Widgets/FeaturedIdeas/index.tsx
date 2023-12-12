import { useTranslations } from 'next-intl';
import IdeaComponent from '@/components/ui-component/Idea';
import { api } from '@/utils/api';
import { type WidgetType } from '@/components/widgets';

export interface FeaturedContent {
  ids: {
    id: string
    label: string
  }[]
}

const FeaturedIdeas = ({ widget }: { widget: WidgetType & { content: FeaturedContent } }) => {
  const t = useTranslations('Home');

  const { data } = api.ideas.getAll.useQuery({
    filters: {
      id: { in: widget?.content?.ids?.map((idea) => idea.id) }
    }
  });
  const { data: lifeCycleGroupData } = api.lifeCycleGroup.getAll.useQuery();

  if (!data) {
    return <></>;
  }
  const [ideas, total] = data


  return (
    <div className="mt-16 max-sm:p-3">
      <h2 className="mb-5 border-b pb-5">{t('featured_ideas_header')}</h2>
      <div className={`${total === 1 ? 'grid w-full grid-cols-1 gap-x-4 gap-y-12': 'grid w-full grid-cols-1 gap-x-4 gap-y-12 p-3 sm:grid-cols-2 sm:p-0 lg:grid-cols-4 lg:p-0' }`}>
        {ideas.map((idea) => {
          return <IdeaComponent fullWidth={total === 1} key={`idea-${idea.id}`} idea={idea} lifeCycleGroup={lifeCycleGroupData ?? []} />;
        })}
      </div>
    </div>
  );
};

export default FeaturedIdeas;
