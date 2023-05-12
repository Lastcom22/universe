import { api } from '@/utils/api';
import BreadcrumbsIdea from '@/components/ui-component/Breadcrumbs';
import { useRouter } from 'next/router';
import Loader from '@/components/ui-component/Loader';
import SidebarContestDetail from '@/components/ui-component/SideBarContestDetail';
import ContestDetail from '@/components/ui-component/ContestDetail';
import type { Contest, Room, IdeaToContest, Category } from '@prisma/client';
import ContestLastestIdeas from '@/components/ui-component/ContestsLastestIdeas';
import { type IdeaView } from '@/components/ui-component/Idea';
import withPermission, { type WithPermissionProps } from '@/hof/withPermission';
import NotAuthorized from '../ui-component/NotAuthorized';

export type ContestProps = Contest & {
  room: Room | null;
  ideas: (IdeaToContest & {
    idea: IdeaView;
  })[];
  categories: Category[];
};

const DetailContest = ({ checkPermission }: WithPermissionProps) => {
  const router = useRouter();
  const now = new Date();

  const idContest = router.query.id as string;

  const { data: contestData, isLoading } = api.contest.get.useQuery({ id: idContest });

  const { data: lifeCycleGroupData } = api.lifeCycleGroup.getAll.useQuery();

  const isAllowed = checkPermission('view_contest');

  if (isLoading) {
    return <Loader />;
  }
  if (!contestData) {
    return null;
  }

  return (
    <>
      {!isAllowed && <NotAuthorized />}
      {isAllowed && (
        <div className="flex w-full max-w-6xl flex-col">
          <BreadcrumbsIdea />
          <div className="mb-5 flex flex-row">
            <ContestDetail contest={contestData} />
            <SidebarContestDetail contest={contestData} />
          </div>
          {contestData.startDate <= now && <ContestLastestIdeas contest={contestData} lifeCycleGroupData={lifeCycleGroupData} />}
        </div>
      )}
    </>
  );
};

export default withPermission(DetailContest);
