import type { IdeaView } from '@/components/ui-component/Idea';
import IdeaLifeCycle from '@/components/ui-component/Idea/IdeaLifeCycle';
import type { LifeCycleGroupView } from '@/components/ui-component/Idea';
import { useTranslations } from 'next-intl';
import { FormatRelativeDate } from '@/utils/dates/newDateFormat';

const IdeaLifeCyclePanel = ({ idea, groupCycles }: { idea: IdeaView, groupCycles: LifeCycleGroupView[] }) => {

	const t = useTranslations('IdeaLifeCycle');

	return <div className="rounded border shadow-md bg-white max-sm:flex sm:flex-wrap flex-col">
		<p className='p-2'>{t("created-at-title")}</p>
		<div className='w-3/5'>
			<IdeaLifeCycle currentCycle={idea.status?.name ?? ''} image={idea.status?.image ?? ''} statusSize='h-3 w-3' groupCycles={groupCycles} detailView size='lg' />
		</div>
		<div className="text-xs bg-gray-100 p-4 text-primaryDark">
			{idea.lifeCycleHistoric.map((his)=>(
				<div key={his.id} className='my-2'>
				<p className="label-text-xs text-gray-600">{FormatRelativeDate(his.createdAt as unknown as string ?? '', t)}{t('created-at-time')}</p>
			    <span className="label-text-xs">{his.status?.name ?? ''}</span>
				</div>
			))}
			
		</div>
	</div>

};

export default IdeaLifeCyclePanel;