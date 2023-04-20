import { type Idea } from '@prisma/client';
import type { User, IdeaCategory, LifeCycle, LifeCycleGroup, Comment, IdeaToUser } from '@prisma/client';
import HTMLEllipsis from 'react-lines-ellipsis/lib/html'
import Image from 'next/image';
import Link from 'next/link';
import { Contest } from '@prisma/client';
import { useTranslations } from 'next-intl';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faCalendar, faLightbulb, faEye, faComment, faThumbsUp } from '@fortawesome/free-solid-svg-icons';

const PresentContestComponent = ({contest, oneColumn}: {contest: Contest, oneColumn: boolean}) => {
	const t = useTranslations('Contest');

	return <div className="rounded border hover:shadow-md">
		<Link href={`/contests/${contest?.id ?? ''}/view`}> 
		
		<div className="grid grid-cols-2 gap-4">
			<div className="h-48 overflow-hidden">
           		<Image alt={contest.title} src={contest.image || ''} width={600} height={0} className="w-full" />
          	</div>
		  	<div className="">
				<h2 className="text-xl h-16">{contest.title}</h2>
			</div>
			</div>
			<div className="border-t-2 border-t-sky-500 bg-slate-100">
				<div className="py-4 px-4">
					<FontAwesomeIcon icon={faLightbulb} size="sm" className="m-auto" />
					<span className="font-bold pr-3 border-r-2 pr-5"> ideas 0 </span>
					<span className="pr-5 pl-5">
						<FontAwesomeIcon icon={faEye}  /> 
					</span>
					<span className="pr-5">
						<FontAwesomeIcon icon={faComment}  /> 
					</span>
					<span>
						<FontAwesomeIcon icon={faThumbsUp} /> 
					</span>
				</div>
			</div>

		</Link>
	</div>
	
};

export default PresentContestComponent;