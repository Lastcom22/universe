import type { IdeaView } from '@/components/ui-component/Idea';
import IdeaLifeCycle from '@/components/ui-component/Idea/IdeaLifeCycle';
import type { LifeCycleGroupView } from '@/components/ui-component/Idea';
import { getMonthsDiff } from '@/utils/dates/datesUtils';
import { useTranslations } from 'next-intl';

const IdeaLifeCyclePanel = ({ idea, groupCycles }: { idea: IdeaView, groupCycles: LifeCycleGroupView[] }) => {

	const t = useTranslations('IdeaLifeCycle');
	const monthsDiff = getMonthsDiff(idea.createdAt)

	return <div className="rounded border shadow-md bg-white max-sm:flex sm:flex-wrap flex-col">
		<p className='p-2'>{t("created-at-title")}</p>
		<div className='w-2/4'>
			<IdeaLifeCycle currentCycle={idea.status?.name ?? ''} statusSize='h-3 w-3' groupCycles={groupCycles} detailView size='lg' />
		</div>
		<div className="text-xs bg-gray-100 p-4 text-primaryDark">
			<p className="label-text-xs text-gray-600">{t("created-at-since")} {monthsDiff} {t("created-at-months")}</p>
			<span className="label-text-xs">{idea.status?.name ?? ''}</span>
		</div>
	</div>

};

export default IdeaLifeCyclePanel;