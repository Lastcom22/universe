import { api } from '@/utils/api';
import IdeaComponent from '@/components/ui-component/Idea';
import { useTranslations } from 'next-intl';

const ViewSimilarsIdeas = ({ id }: { id: string }) => {

  const t = useTranslations('IdeaDetail');

  const { data: relatedRelationships, isLoading: ideasSimilarityIsLoading } = api.SimilarityRelationship.getRelationWithIdea.useQuery({
    id: id
  });

  const { data: lifeCycleGroupData, isLoading: lifeCycleGroupIsLoading } = api.lifeCycleGroup.getAll.useQuery();

  const relationshipsForIdea = relatedRelationships
    ?.filter((relationship) => relationship.ideaAId === id || relationship.ideaBId === id)
    .map((relationship) => {
      const otherIdea = relationship.ideaAId === id ? relationship.ideaB : relationship.ideaA;
      return otherIdea;
    });

  if (ideasSimilarityIsLoading || !relationshipsForIdea || lifeCycleGroupIsLoading) {
    return <>....</>;
  }

  return (
    <>
  {relationshipsForIdea.length > 0 && <h2 className='mb-16'>{t('titleViewSimilarIdea')}</h2>}
    <div className="w-full grid grid-cols-1 p-3 sm:grid-cols-2 sm:p-0 lg:grid-cols-4 lg:p-0 gap-x-4 gap-y-12">
      {relationshipsForIdea.map((idea) => (
        <div key={idea.id}>
          <IdeaComponent key={`idea-${idea.id}`} idea={idea} lifeCycleGroup={lifeCycleGroupData ?? []} />
        </div>
      ))}
    </div>
    </>
  
  );
};

export default ViewSimilarsIdeas;
