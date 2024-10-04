import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faEye, faComment, faThumbsUp } from '@fortawesome/free-regular-svg-icons';
import type { IdeaView } from '@/components/ui-component/Idea';
import { type SizeProp } from '@fortawesome/fontawesome-svg-core';
import { type IconProp } from '@fortawesome/fontawesome-svg-core';
import { pickColorBasedOnBackground } from '@/utils/color';
import { env } from '@/env.mjs';

interface Props {
  idea: IdeaView;
  detailView?: boolean;
  size: SizeProp;
  color: string;
}

const IdeaStatisticsBar = ({ idea, color, detailView, size }: Props) => {
  //settings
  const alwaysBlank = env.NEXT_PUBLIC_CONFIG_CLIENT === 'universe_bpd' && !detailView;

  return (
    <>
      <div
        style={{ color: alwaysBlank ? '#ffffff' : pickColorBasedOnBackground(color) }}
        className={`
		${detailView ? 'justify-around' : 'mr-3 justify-end gap-3'}
		flex-row" flex`}
      >
        <div>
          <FontAwesomeIcon icon={faEye as IconProp} size={size} /> {idea.totalViews}
        </div>
        <div>
          <FontAwesomeIcon icon={faComment as IconProp} size={size} /> {idea.totalComments}
        </div>
        <div>
          <FontAwesomeIcon icon={faThumbsUp as IconProp} size={size} /> {idea.totalVotes}{' '}
        </div>
      </div>
    </>
  );
};

export default IdeaStatisticsBar;
