import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faEye, faComment, faThumbsUp } from '@fortawesome/free-regular-svg-icons';
import type { IdeaView } from '@/components/ui-component/Idea';
import { type SizeProp } from '@fortawesome/fontawesome-svg-core';
import { type IconProp } from '@fortawesome/fontawesome-svg-core';

interface Props {
	idea: IdeaView,
	textBlack?: boolean,
	detailView?: boolean,
	size: SizeProp,
}

const IdeaStatisticsBar = ({ idea, textBlack, detailView, size }: Props) => {

	return <>
		<div className={`
		${textBlack ? 'text-black' : 'text-white'}
		${detailView ? 'justify-around' : 'justify-end gap-3 mr-3'}
		flex flex-row"`}>
			<div><FontAwesomeIcon icon={faEye as IconProp} size={size} /> {idea.totalViews}</div>
			<div><FontAwesomeIcon icon={faComment as IconProp} size={size} /> {idea.totalComments}</div>
			<div><FontAwesomeIcon icon={faThumbsUp as IconProp} size={size} /> {idea.totalVotes} </div>
		</div>
	</>
};

export default IdeaStatisticsBar;
