import type { Idea, User, IdeaCategory, LifeCycle, Comment, IdeaToUser } from '@prisma/client';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faEye, faComment, faThumbsUp } from '@fortawesome/free-solid-svg-icons';
import Image from 'next/image';
import Link from 'next/link';

export type IdeaView = (Idea & {
	createdBy: User;
	category: IdeaCategory;
	status: LifeCycle;
	comments: Comment[];
	userInteractions: IdeaToUser[];
  })

const Idea = ({idea}: {idea: IdeaView}) => {
	const views = 0

	return <div className="w-1/4 rounded border hover:shadow-md">
		<Link href={`/ideas/${idea?.id ?? ''}/view`}> 
		<div className="bg-red-700 text-white grid justify-items-end rounded-t" >
			<div>
				<span className="mr-1.5"><FontAwesomeIcon icon={faEye} size="xs" /> {idea.totalViews}</span>
				<span className="mr-1.5"><FontAwesomeIcon icon={faComment} size="xs" /> {idea.totalComments}</span>
				<span className="mr-1.5"><FontAwesomeIcon icon={faThumbsUp} size="xs" /> {idea.totalLikes} </span>
			</div>
		</div>
		<div>		
		
			<Image alt={idea.category.name} src={idea.category.image || ""} width={310} height={100}/>
		</div>
		<div className="pt-3 h-72 bg-white px-4">
			<p className="text-xs h-5">{idea.category.name}</p>
			<h2 className="text-xl h-16">{idea.title}</h2>
			<p>{idea.id}</p>
		</div>

        <div className="flex flex-row rounded-b bg-background h-14 rounderd-b border-t">
            <div className="flex flex-row items-center text-center basis-1/2">
                <span className="h-6 w-6 rounded-full text-white bg-teal-600 m-1">A</span>
                <p className="text-xs">{idea.createdBy.name}</p>
            </div>
            <div className="flex flex-row items-center text-center border-l basis-1/2 p-2">
                <span className="h-6 w-6 rounded-full text-white bg-slate-300 m-1">A</span>
                <p className="text-xs">{idea.status.name}</p>
            </div>
        </div>
		</Link>
	</div>
	
};

export default Idea;
