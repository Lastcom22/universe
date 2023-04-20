import ContestActionBar from '../ContestActionBar';
import type { Contest, Idea } from '@prisma/client';
import ContestStatisticsPanel from '../ContestStatisticsPanel';
import Button from '../Button';
import { useTranslations } from 'next-intl';

export type ContestProps = {
	ideas: Idea[]
  } & Contest;

const SidebarContestDetail = ({ contest }: { contest: ContestProps }) => {
	const t = useTranslations('Contest');
  return (
    <>
      <div className="flex w-1/4 flex-col rounded gap-5">
        <ContestActionBar />
		<Button classButton='w-full text-white' label={t('button')}/>
        <ContestStatisticsPanel contest={contest} />
      </div>
    </>
  );
};

export default SidebarContestDetail;
