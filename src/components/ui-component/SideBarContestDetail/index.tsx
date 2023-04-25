import ContestActionBar from '../ContestActionBar';
import type { Contest, Idea } from '@prisma/client';
import ContestStatisticsPanel from '../ContestStatisticsPanel';
import Button from '../Button';
import { useTranslations } from 'next-intl';
import ContestStage from '../ContestStage';
import { IdeaView } from '../Idea';

export type ContestProps = {
	ideas: IdeaView[]
  } & Contest;

const SidebarContestDetail = ({ contest }: { contest: ContestProps }) => {
	const t = useTranslations('Contest');
  const now = new Date();

  return (
    <>
      <div className="flex w-1/4 flex-col rounded gap-5">
        <ContestActionBar />
		    {(contest.startDate <= now && contest.endDate >= now) && <Button classButton='w-full text-white' label={t('button')}/>}
        <ContestStatisticsPanel contest={contest} />
        <ContestStage contest={contest}/>
      </div>
    </>
  );
};

export default SidebarContestDetail;
