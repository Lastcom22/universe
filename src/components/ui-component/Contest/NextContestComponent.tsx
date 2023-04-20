import { type Idea } from '@prisma/client';
import type { User, IdeaCategory, LifeCycle, LifeCycleGroup, Comment, IdeaToUser } from '@prisma/client';
import HTMLEllipsis from 'react-lines-ellipsis/lib/html'
import Image from 'next/image';
import Link from 'next/link';
import { Contest } from '@prisma/client';
import { useTranslations } from 'next-intl';

const NextContestComponent = ({contest}: {contest: Contest}) => {
	const t = useTranslations('Contest');

	return <div className="rounded border hover:shadow-md">
		<Link href={`/contests/${contest?.id ?? ''}/view`}> 
		
		<div className="pt-3 h-60 bg-white px-4">
			<h2 className="text-xl h-16">{contest.title}</h2>
			<HTMLEllipsis unsafeHTML={contest.description} maxLine={2} ellipsis='...' basedOn='letters'/>
		</div>

		</Link>
	</div>
	
};

export default NextContestComponent;