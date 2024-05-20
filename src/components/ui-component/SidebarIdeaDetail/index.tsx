import IdeaActionBar from '@/components/ui-component/IdeaActionBar';
import IdeaInfoCreatedPanel from '@/components/ui-component/IdeaInfoCreatedPanel';
import IdeaLifeCyclePanel from '@/components/ui-component/IdeaLifeCyclePanel';
import type { IdeaProps } from '@/components/ui-component/Idea';
import IdeaStatisticsPanel from '@/components/ui-component/IdeaStatisticsPanel';
import IdeaTags from '../IdeaTags';
import IdeaInfoContributor from '../panelSidebarContributor';
import IdeaDuplicatePanel from '../panelDuplicateIdea';
import IdeaMainPanel from '../panelDuplicateIdea/MainIdea';
import { useSession } from 'next-auth/react';
import IdeaActionBarPublic from '../IdeaActionBar/publicActionBar';
import { type EdgeConfig } from '@/types/edge_config';

const SidebarIdeaDetail = ({ settings, idea }: {settings: EdgeConfig} & IdeaProps) => {
  const { data } = useSession();
  const user = data?.user;

  return (
    <div className="relative flex w-1/4 flex-col rounded max-sm:w-full">
      {data ? <IdeaActionBar settings={settings} idea={idea} session={data} /> : <IdeaActionBarPublic idea={idea} />}
      <IdeaStatisticsPanel idea={idea} />
      {idea.duplicateIdea && idea.duplicateIdea?.length > 0 && <IdeaDuplicatePanel idea={idea} />}
      <IdeaInfoCreatedPanel idea={idea} settings={settings}/>
      {idea.contributor && idea.contributor.length > 0 && <IdeaInfoContributor idea={idea} settings={settings} />}
      {user && <IdeaLifeCyclePanel idea={idea} />}
      {idea.tags?.length && idea.tags?.length > 0 && (
        <div className="my-5">
          <IdeaTags idea={idea} />
        </div>
      )}
      {idea.mainIdea && idea.mainIdea?.length > 0 && <IdeaMainPanel idea={idea} />}
    </div>
  );
};

export default SidebarIdeaDetail;
