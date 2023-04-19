import type { Idea, IdeaCategory, User, IdeaToUser, LifeCycle, Comment as prismaComment, LifeCycleGroup, Contest } from '@prisma/client';
import IdeaComponent from '@/components/ui-component/Idea';
import ContestComponent from '@/components/ui-component/Contest';


function SearchList({filteredContests}: {filteredContests: Contest[]|undefined}){
  return (
    <div className="w-full grid grid-cols-4 gap-x-4 gap-y-12">
      {filteredContests?.map(contest => 
        <ContestComponent key={`contest-${contest.id}`} contest={contest} />
      )}
    </div>
  );
}

export default SearchList;