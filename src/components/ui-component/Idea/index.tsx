import type { IdeaToLanguage, Idea, User, Category, LifeCycle, LifeCycleGroup, Comment, IdeaToUser, IdeaTag } from '@prisma/client';
import HTMLEllipsis from 'react-lines-ellipsis/lib/html'
import Image from 'next/image';
import Link from 'next/link';
import IdeaLifeCycle from '@/components/ui-component/Idea/IdeaLifeCycle';
import IdeaStatisticsBar from '@/components/ui-component/IdeaStatisticsBar';
import NameWithInitial from '@/components/ui-component/NameWithInitial';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faTrophy } from '@fortawesome/free-solid-svg-icons';


export type IdeaView = (Idea & {
	ideaInfo: IdeaToLanguage[];
	authors: User[];
	createdBy: User;
	category: Category;
	status?: LifeCycle;
	comments: Comment[];
	tags: IdeaTag[];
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
	winner?: boolean
}

const IdeaComponent = ({idea, lifeCycleGroup, winner}: IdeaProps) => {

	const ideaInfo = idea.ideaInfo.find(x=>x.languageId===idea.languageId) || idea.ideaInfo[0]

	return <div className="rounded border hover:shadow-md">
		<Link href={`/ideas/${idea?.id ?? ''}/view`}> 
		<div className={`${winner ? 'bg-violet-900 justify-between flex flex-row':'bg-red-700 justify-items-end'} text-white  rounded-t`} >
			{winner && <div className='flex text-yellow-400 items-center'><FontAwesomeIcon icon={faTrophy} className='pl-2'/></div>}
			<IdeaStatisticsBar idea={idea} size="xs"/> 
		</div>
		
		<div>
			<Image alt={idea.category.name} src={idea.image || idea.category.image || ''} width={310} height={300} className='h-56 object-cover'/>
		</div>
		<div className="pt-3 h-60 bg-white px-4">
			<p className="text-xs h-5">{idea.category.name}</p>
			<h2 className="text-xl h-16">{ideaInfo?.title}</h2>
			<HTMLEllipsis unsafeHTML={ideaInfo?.description} maxLine={2} ellipsis='...' basedOn='letters'/>
		</div>

        <div className="flex flex-row rounded-b bg-background h-18 rounderd-b border-t">
            
			<div className="flex flex-row items-center text-center basis-2/3 mx-4 max-sm:basis-1/3">
				
				<NameWithInitial name={idea.createdBy?.name || ''} />
            </div>
			<div className='flex flex-col border-l mx-3 max-sm:mx-12'>
				{idea.status && <IdeaLifeCycle currentCycle={idea.status.name} groupCycles={lifeCycleGroup} size='xs'/> }
			</div>
        </div>
		</Link>
	</div>
	
};

export default IdeaComponent;
