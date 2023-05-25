import { useLocale, useTranslations } from 'next-intl';
import parse, { domToReact, Element } from 'html-react-parser';
import IdeaComponent from '@/components/ui-component/Idea';
import { api } from '@/utils/api';
import {type WidgetType } from '@/components/widgets';

export interface FeaturedContent {
  ids: {
    id: string
    label: string
  }[]
}

const FeaturedIdeas = ({ widget }: { widget: WidgetType & { content: FeaturedContent} }) => {
  const t = useTranslations('Home');
  
  const { data } = api.ideas.getAll.useQuery({
    filters: {
      id: { in: widget.content.ids.map((idea) => idea.id) }
    }
  });
  const { data: lifeCycleGroupData, isLoading: lifeCycleGroupIsLoading } = api.lifeCycleGroup.getAll.useQuery();

  if (!data) {
    return <></>;
  }
  const [ideas, total] = data
  return (
    <div className="mt-16">
      <h2 className="mb-5 border-b pb-5">{t('featured_ideas_header')}</h2>
      <div className={`grid w-full grid-cols-${total} gap-x-4 gap-y-12`}>
        {ideas.map((idea) => {
          return <IdeaComponent key={`idea-${idea.id}`} idea={idea} lifeCycleGroup={lifeCycleGroupData ?? []} />;
        })}
      </div>
    </div>
  );
};

export default FeaturedIdeas;
