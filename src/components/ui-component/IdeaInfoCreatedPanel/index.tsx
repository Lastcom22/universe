import type { Idea, User, IdeaCategory, LifeCycle, Comment, IdeaToUser } from '@prisma/client';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faEye, faComment, faThumbsUp,faCalendar } from '@fortawesome/free-solid-svg-icons';
import Image from 'next/image';
import Link from 'next/link';
import type { IdeaView } from '../Idea';
import { useTranslations } from 'next-intl';

const IdeaInfoCreatedPanel = ({idea}: {idea: IdeaView}) => {
	const t = useTranslations('IdeaInfoAuthor');

	return ( 
		<div className="rounded border shadow-md bg-white mb-5">
			<p>{t("created-by")}</p>
			<div className='flex flex-row  p-2'>
				<div className="h-10 w-10 rounded-full text-white bg-teal-600 m-1 justify-center py-2">A</div>
				<div className="text-xs">{idea.createdBy.name}</div>
			</div>
			
			<div className="text-xs bg-slate-200 p-2">
				<FontAwesomeIcon icon={faCalendar} size="sm" /> 
				{idea.createdAt.toLocaleString('es-ES')}
			</div>
		</div>
	);
};

export default IdeaInfoCreatedPanel;
