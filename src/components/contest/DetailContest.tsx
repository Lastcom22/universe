import { api } from '@/utils/api';
import BreadcrumbsIdea from '@/components/ui-component/Breadcrumbs';
import { useRouter } from 'next/router';
import Loader from '@/components/ui-component/Loader';
import SidebarContestDetail from '@/components/ui-component/SideBarContestDetail';
import ContestDetail from '@/components/ui-component/ContestDetail';
import type { Contest, Room, IdeaToContest, Category, ContestToLanguage, RoomToLanguage } from '@prisma/client';
import ContestLastestIdeas from '@/components/ui-component/ContestsLastestIdeas';
import { type IdeaView } from '@/components/ui-component/Idea';
import withLanguage, { type WithLanguageProps } from '@/hof/withLanguage';

export type ContestProps = Contest & {
  contestInfo: ContestToLanguage[];
  totalIdeasToContest?: number;
  ideas: (IdeaToContest & {
    idea: IdeaView;
  })[];
  room: (Room & {roomInfo: RoomToLanguage[]} | null)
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
      <BreadcrumbsIdea id={idContest} name={contestData?.contestInfo[0]?.title ?? 'none'}/>
      <div className="mb-5 flex flex-row max-sm:flex-col">
        <ContestDetail contest={contestData} getLanguageId={getLanguageId} />
        
        <SidebarContestDetail contest={contestData} getLanguageId={getLanguageId}/>
      </div>
      {contestData.startDate <= now && <ContestLastestIdeas contest={contestData} lifeCycleGroupData={lifeCycleGroupData} />}
    </div>
  );
};

export default withLanguage(DetailContest);
