import SearchCard from "./SearchCard";
import { Idea, IdeaCategory, User, IdeaToUser, LifeCycle, Comment as prismaComment, LifeCycleGroup } from '@prisma/client';
import IdeaComponent from '@/components/ui-component/Idea';



function SearchList({filteredIdeas, lifeCycleGroupData}: {filteredIdeas:((Idea & {
  createdBy: User;
  category: IdeaCategory;
  status: LifeCycle;
  comments: prismaComment[];
  userInteractions: IdeaToUser[];
})[] | undefined),
lifeCycleGroupData: (LifeCycleGroup & {
  lifeCycle: LifeCycle[];
})[] | undefined}) {

  const filtered = filteredIdeas?.map(idea => <IdeaComponent key={`idea-${idea.id}`} idea={idea} lifeCycleGroup={lifeCycleGroupData!} />);
  return (
    <div className="w-full flex flex-wrap flex-row place-content-around gap-4 gap-y-14">
      {filtered}
    </div>
  );
}

export default SearchList;