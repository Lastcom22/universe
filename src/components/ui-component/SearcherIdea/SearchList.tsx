import type { LifeCycle, LifeCycleGroup } from '@prisma/client';
import IdeaComponent from '@/components/ui-component/Idea';
import { type IdeaView } from '@/components/ui-component/Idea';
import type { IdeaToUserView } from '../Idea/ideaHorizontal';


function SearchList({ filteredIdeas, lifeCycleGroupData, ideaToUser }: {
  filteredIdeas: (IdeaView[] | undefined),
  ideaToUser: IdeaToUserView,
  lifeCycleGroupData: (LifeCycleGroup & {
    lifeCycle: LifeCycle[];
  })[] | undefined
}) {
  return (
    <div className="w-full grid grid-cols-4 gap-x-4 gap-y-12 lg max-sm:grid-cols-1">
      {filteredIdeas?.map(idea =>
        <IdeaComponent key={`idea-${idea.id}`} idea={idea} ideaToUser={ideaToUser} lifeCycleGroup={lifeCycleGroupData ?? []} />
      )}
    </div>
  );
}

export default SearchList;