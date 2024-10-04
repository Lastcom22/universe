import type { IdeaView } from '@/components/ui-component/Idea';
import IdeaStatisticsBar from '@/components/ui-component/IdeaStatisticsBar';

const IdeaStatisticsPanel = ({ idea }: { idea: IdeaView }) => {
  return (
    <>
      <div className="mb-5 rounded border bg-white py-3 shadow-md">
        <IdeaStatisticsBar idea={idea} size="lg" color="#ffffff" detailView />
      </div>
    </>
  );
};

export default IdeaStatisticsPanel;
