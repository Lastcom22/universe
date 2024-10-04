import { api } from '@/utils/api';
import IdeaComponent from '@/components/ui-component/Idea';
import { useTranslations } from 'next-intl';
import { type EdgeConfig } from '@/types/edge_config';

const ViewSimilarsIdeas = ({ id, settings }: { id: string; settings: EdgeConfig }) => {
  const t = useTranslations('IdeaDetail');

  const { data: relatedRelationships, isLoading: ideasSimilarityIsLoading } = api.SimilarityRelationship.getRelationWithIdea.useQuery({
    id: id
  });

  const relationshipsForIdea = relatedRelationships
    ?.filter((relationship) => relationship.ideaAId === id || relationship.ideaBId === id)
    .map((relationship) => {
      const otherIdea = relationship.ideaAId === id ? relationship.ideaB : relationship.ideaA;
      return otherIdea;
    });

  if (ideasSimilarityIsLoading || !relationshipsForIdea) {
    return <>....</>;
  }

  return (
    <>
      {relationshipsForIdea.length > 0 && <h2 className="mb-16">{t('titleViewSimilarIdea')}</h2>}
      <div className="grid w-full grid-cols-1 gap-x-4 gap-y-12 p-3 sm:grid-cols-2 sm:p-0 lg:grid-cols-4 lg:p-0">
        {relationshipsForIdea.map((idea) => (
          <div key={idea.id}>
            <IdeaComponent key={`idea-${idea.id}`} idea={idea} settings={settings} />
          </div>
        ))}
      </div>
    </>
  );
};

export default ViewSimilarsIdeas;
