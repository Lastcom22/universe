import { type Idea } from '@prisma/client';
import type { User, IdeaCategory, LifeCycle, LifeCycleGroup, Comment, IdeaToUser } from '@prisma/client';
import HTMLEllipsis from 'react-lines-ellipsis/lib/html'
import Image from 'next/image';
import Link from 'next/link';
import { Contest } from '@prisma/client';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faCalendar, faLightbulb } from '@fortawesome/free-solid-svg-icons';
import { useTranslations } from 'next-intl';

const PastContestComponent = ({contest}: {contest: Contest}) => {

	const t = useTranslations('Contest');

	return <div className="rounded border hover:shadow-md">
		
		<div className="bg-white">
		<Link href={`/contests/${contest?.id ?? ''}/view`}> 
			<div className="h-24 overflow-hidden">
				<Image alt={contest.title} src={contest.image || ""} width={600} height={0} className="w-full" />
			</div>
			<h3 className="h-12 px-3 text-secondary">{contest.title}</h3>
		</Link>
			<div className="text-primary text-xs pl-3 pb-1">	
					<FontAwesomeIcon icon={faCalendar} size="xs" className='m-auto'/>
					<span> {t('finished')}</span>
			</div>
			<div className="text-sm border-t-2 border-t-sky-500 bg-slate-100 py-3 px-3">
				<FontAwesomeIcon icon={faLightbulb} size="sm" className="m-auto" />
				<span className="border-r-2 pr-5 font-bold"> {t('ideas')} {contest.ideas.length} </span>
			</div>
		</div>

	</div>
	
};

export default PastContestComponent;