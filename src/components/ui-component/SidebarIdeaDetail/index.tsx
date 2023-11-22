import IdeaActionBar from '@/components/ui-component/IdeaActionBar';
import IdeaInfoCreatedPanel from '@/components/ui-component/IdeaInfoCreatedPanel';
import IdeaLifeCyclePanel from '@/components/ui-component/IdeaLifeCyclePanel';
import type { IdeaProps } from '@/components/ui-component/Idea';
import IdeaStatisticsPanel from '@/components/ui-component/IdeaStatisticsPanel';
import { type WithPermissionProps } from '@/hof/withPermission';
import IdeaTags from '../IdeaTags';
import IdeaInfoContributor from '../panelSidebarContributor';

const SidebarIdeaDetail = ({
  idea,
  callback,
  lifeCycleGroup,
  ideaToUser,
  checkPermission
}: IdeaProps & { callback: () => void } & WithPermissionProps) => {
  return (
    <div className="relative flex w-1/4 flex-col rounded max-sm:w-full">
      <IdeaActionBar idea={idea} ideaToUser={ideaToUser} checkPermission={checkPermission} callbackUser={callback} />
      <IdeaStatisticsPanel idea={idea} />
      <IdeaInfoCreatedPanel idea={idea} />
      {idea.contributor && idea.contributor.length > 0 && <IdeaInfoContributor idea={idea} />}
      <IdeaLifeCyclePanel idea={idea} groupCycles={lifeCycleGroup} />
      {idea.tags?.length > 0 && (
        <div className="my-5">
          <IdeaTags idea={idea} />
        </div>
      )}
    </div>
  );
};

export default SidebarIdeaDetail;
