import type { Idea, User, IdeaCategory, LifeCycle, LifeCycleGroup, Comment, IdeaToUser } from '@prisma/client';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faEye, faComment, faThumbsUp } from '@fortawesome/free-solid-svg-icons';
import Image from 'next/image';
import Link from 'next/link';
import IdeaLifeCycle from './IdeaLifeCycle';
import IdeaStatisticsBar from '../IdeaStatisticsBar';


export type IdeaView = (Idea & {
	createdBy: User;
	category: IdeaCategory;
	status: LifeCycle;
	comments: Comment[];
	userInteractions: IdeaToUser[];
})

export type LifeCycleGroupView = (LifeCycleGroup & {
    lifeCycle: LifeCycle[];
})

export type IdeaToUserView = (IdeaToUser)

export interface IdeaProps {
	idea: IdeaView,
	lifeCycleGroup: LifeCycleGroupView[]
	ideaToUser?: IdeaToUser
}

const Idea = ({idea, lifeCycleGroup}: IdeaProps) => {
	const views = 0

	return <div className="rounded border hover:shadow-md">
		<Link href={`/ideas/${idea?.id ?? ''}/view`}> 
		<div className="bg-red-700 text-white grid justify-items-end rounded-t" >
			<IdeaStatisticsBar idea={idea} size="xs"/> 
		</div>
		
		<div>		
			<Image alt={idea.category.name} src={idea.category.image || ""} width={310} height={100}/>
		</div>
		<div className="pt-3 h-60 overflow-auto bg-white px-4">
			<p className="text-xs h-5">{idea.category.name}</p>
			<h2 className="text-xl h-16">{idea.title}</h2>
			<p className=''>{idea.description}</p>
		</div>

        <div className="flex flex-row rounded-b bg-background h-18 rounderd-b border-t">
            <div className="flex flex-row items-center text-center basis-1/2">
				<div className='w-1/4'>
                	<div className="h-6 w-6 rounded-full text-white bg-teal-600 m-1">{idea.createdBy.name?.charAt(0)}</div>
				</div>
                <p className="text-xs">{idea.createdBy.name}</p>
            </div>
			<div className='flex flex-col border-l'>
				<IdeaLifeCycle currentCycle={idea.status.name} groupCycles={lifeCycleGroup} size='xs'/>
			</div>
        </div>
		</Link>
	</div>
	
};

export default Idea;
