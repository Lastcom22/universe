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
			<p className="p-2">{t("created-by")}</p>
			<div className='flex flex-row p-2'>
				<div className="h-10 w-10 rounded-full text-white bg-teal-600 m-1 text-center py-2">A</div>
				<div className="flex items-center ml-2 text-sm">{idea.createdBy.name}</div>
			</div>

			<div className="text-xs bg-slate-100 p-4 text-primary">
				<FontAwesomeIcon icon={faCalendar} size="sm" />
				{idea.createdAt.toLocaleString('es-ES')}
			</div>
		</div>
	);
};

export default IdeaInfoCreatedPanel;
