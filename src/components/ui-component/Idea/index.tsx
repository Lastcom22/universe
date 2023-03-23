import type { Idea, User, IdeaCategory, LifeCycle, Comment, IdeaToUser } from '@prisma/client';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faEye, faComment, faThumbsUp } from '@fortawesome/free-solid-svg-icons';

export type IdeaView = (Idea & {
	createdBy: User;
	category: IdeaCategory;
	status: LifeCycle;
	comments: Comment[];
	userInteractions: IdeaToUser[];
  })

const Idea = ({idea}: {idea: IdeaView}) => {
	const views = 0
	
	return <div className="w-1/4 rounded border">
		<div className="bg-red-700 text-white grid justify-items-end rounded-t" >
			<div>
				<span><FontAwesomeIcon icon={faEye} /> {idea.totalViews}</span>
				{idea.category.image}
				

				<span><FontAwesomeIcon icon={faComment} /> {idea.totalComments}</span>

				<FontAwesomeIcon icon={faThumbsUp} /> 
				{idea.totalLikes}

			</div>
		</div>
		<div>		
				
		</div>
		<div className="pt-3 h-72 bg-white px-4">
			<p className="text-xs">{"categoria"}</p>
			<h2>{idea.title}</h2>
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
	</div>
};

export default Idea;
