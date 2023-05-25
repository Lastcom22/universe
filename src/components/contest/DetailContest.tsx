import { api } from '@/utils/api';
import BreadcrumbsIdea from '@/components/ui-component/Breadcrumbs';
import { useRouter } from 'next/router';
import Loader from '@/components/ui-component/Loader';
import SidebarContestDetail from '@/components/ui-component/SideBarContestDetail';
import ContestDetail from '@/components/ui-component/ContestDetail';
import type { Contest, Room, IdeaToContest, Category, ContestToLanguage } from '@prisma/client';
import ContestLastestIdeas from '@/components/ui-component/ContestsLastestIdeas';
import { type IdeaView } from '@/components/ui-component/Idea';
import withLanguage, { type WithLanguageProps } from '@/hof/withLanguage';
import { useMemo } from 'react';

export type ContestProps = Contest & {
  room: Room | null;
  contestInfo: ContestToLanguage[];
  ideas: (IdeaToContest & {
    idea: IdeaView;
  })[];
  categories: Category[];
};

const DetailContest = ({ getLanguageId }: WithLanguageProps) => {
  const router = useRouter();
  const now = new Date();

  const idContest = router.query.id as string;

  const { data: contestData, isLoading } = api.contest.get.useQuery({ id: idContest });

  const { data: lifeCycleGroupData } = api.lifeCycleGroup.getAll.useQuery();

  if (isLoading) {
    return <Loader />;
  }
  if (!contestData) {
    return null;
  }

  return (
    <div className="flex w-full max-w-6xl flex-col">
      <BreadcrumbsIdea />
      <div className="mb-5 flex flex-row">
        <ContestDetail contest={contestData} getLanguageId={getLanguageId} />
        <SidebarContestDetail contest={contestData} />
      </div>
      {contestData.startDate <= now && <ContestLastestIdeas contest={contestData} lifeCycleGroupData={lifeCycleGroupData} />}
    </div>
  );
};

export default withLanguage(DetailContest);
