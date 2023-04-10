import type {Idea, User, IdeaCategory, LifeCycle, LifeCycleGroup, Comment, IdeaToUser } from '@prisma/client';
import Image from 'next/image';
import Link from 'next/link';
import IdeaLifeCycle from './IdeaLifeCycle';
import IdeaStatisticsBar from '../IdeaStatisticsBar';
import NameWithInitial from '../NameWithInitial';

export type IdeaView = Idea & {
  createdBy: User;
  category: IdeaCategory;
  status: LifeCycle;
  comments: Comment[];
  userInteractions: IdeaToUser[];
};

export type LifeCycleGroupView = LifeCycleGroup & {
  lifeCycle: LifeCycle[];
};

export interface IdeaProps {
  idea: IdeaView;
  lifeCycleGroup: LifeCycleGroupView[];
}

const IdeaComponent = ({ idea, lifeCycleGroup }: IdeaProps) => {
  const maxLengthDescription = 200;

  return (
    <div className="rounded-lg border hover:shadow-md">
      <Link href={`/ideas/${idea?.id}/view`}>
        <div className="grid justify-items-end rounded-t-lg bg-red-700 text-white">
          <IdeaStatisticsBar idea={idea} size="xs" />
        </div>

        <div>
          <Image alt={idea.category?.name} src={idea.category?.image || ''} width={310} height={100} />
        </div>
        <div className="h-60 overflow-auto bg-white px-4 pt-3">
          <p className="h-5 text-xs">{idea.category?.name}</p>
          <h2 className="h-16 text-xl">{idea.title}</h2>
          <p className="">
            {idea.description.slice(0, maxLengthDescription)}
            {idea.description.length > maxLengthDescription ? '...' : ''}
          </p>
        </div>

        <div className="h-18 rounderd-b flex flex-row rounded-b border-t bg-background">
          <div className="flex basis-1/2 flex-row items-center text-center">
            <NameWithInitial name={idea.createdBy?.name || ''} />
          </div>
          <div className="flex flex-col border-l">
            <IdeaLifeCycle currentCycle={idea.status?.name} groupCycles={lifeCycleGroup} size="xs" />
          </div>
        </div>
      </Link>
    </div>
  );
};

export default IdeaComponent;
