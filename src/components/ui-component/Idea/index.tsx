import { type Idea } from '@prisma/client';
import type { User, IdeaCategory, LifeCycle, LifeCycleGroup, Comment, IdeaToUser } from '@prisma/client';
import HTMLEllipsis from 'react-lines-ellipsis/lib/html'
import parse from 'html-react-parser'
import Image from 'next/image';
import Link from 'next/link';
import IdeaLifeCycle from './IdeaLifeCycle';
import IdeaStatisticsBar from '../IdeaStatisticsBar';
import NameWithInitial from '../NameWithInitial';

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
	ideaToUser?: IdeaToUser,
	numComments?: number,
}

const IdeaComponent = ({idea, lifeCycleGroup}: IdeaProps) => {
	const maxLengthDescription = 5;

	return <div className="rounded border hover:shadow-md">
		<Link href={`/ideas/${idea?.id ?? ''}/view`}> 
		<div className="bg-red-700 text-white grid justify-items-end rounded-t" >
			<IdeaStatisticsBar idea={idea} size="xs"/> 
		</div>
		
		<div>
			<Image alt={idea.category.name} src={idea.category.image || ""} width={310} height={100}/>
		</div>
		<div className="pt-3 h-60 bg-white px-4">
			<p className="text-xs h-5">{idea.category.name}</p>
			<h2 className="text-xl h-16">{idea.title}</h2>
			<HTMLEllipsis unsafeHTML={idea.description} maxLine={2} ellipsis='...' basedOn='letters'/>
		</div>

        <div className="flex flex-row rounded-b bg-background h-18 rounderd-b border-t">
            <div className="flex flex-row items-center text-center basis-1/2">
				<NameWithInitial name={idea.createdBy?.name || ''} />
            </div>
			<div className='flex flex-col border-l'>
				<IdeaLifeCycle currentCycle={idea.status.name} groupCycles={lifeCycleGroup} size='xs'/>
			</div>
        </div>
		</Link>
	</div>
	
};

export default IdeaComponent;
