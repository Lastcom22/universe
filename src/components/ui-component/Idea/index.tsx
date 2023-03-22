import { type User } from ".prisma/client"

export interface IdeaProps {
	views?: number,
	comments?: number,
	likes?: number

	title: string,
	description: string,
	category: string,
	image?: string,
	
	user: Partial<User>,
	status?: string
}


const Idea = ({idea}: {idea: IdeaProps}) => {

	console.log(idea)
	return <div className="w-1/4 rounded">
		<div className="bg-red-700 text-white grid justify-items-end rounded-t" >
			<div>{idea.views}</div>
		</div>
		<div>			
		</div>
		<div>
			<p>{idea.category}</p>
			<h2>{idea.title}</h2>
		</div>
	</div>
};

export default Idea;
