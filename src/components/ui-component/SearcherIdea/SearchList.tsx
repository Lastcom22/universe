import type { Idea, IdeaCategory, User, IdeaToUser, LifeCycle, Comment as prismaComment, LifeCycleGroup } from '@prisma/client';
import IdeaComponent from '@/components/ui-component/Idea';
import { IdeaView } from '@/components/ui-component/Idea';

function SearchList({filteredIdeas, lifeCycleGroupData}: {filteredIdeas:(IdeaView[] | undefined),
lifeCycleGroupData: (LifeCycleGroup & {
  lifeCycle: LifeCycle[];
})[] | undefined}) {
  return (
    <div className="w-full grid grid-cols-4 gap-x-4 gap-y-12">
      {filteredIdeas?.map(idea => 
        <IdeaComponent key={`idea-${idea.id}`} idea={idea} lifeCycleGroup={lifeCycleGroupData ?? []} />
      )}
    </div>
  );
}

export default SearchList;