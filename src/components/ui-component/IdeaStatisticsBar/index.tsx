import type { Idea, User, IdeaCategory, LifeCycle, Comment, IdeaToUser } from '@prisma/client';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faEye, faComment, faThumbsUp } from '@fortawesome/free-regular-svg-icons';
import type { IdeaView } from '../Idea';
import { SizeProp } from '@fortawesome/fontawesome-svg-core';

interface Props {
	idea: IdeaView, 
    textBlack?: boolean,
	detailView?: boolean,
	size: SizeProp | undefined,
}

const IdeaStatisticsBar = ({idea, textBlack, detailView, size} : Props) => {

	return <>
		<div className={ `
		${textBlack ? 'text-black':'text-white'}
		${detailView ? 'justify-around':'justify-end gap-3 mr-3'}
		flex flex-row"`}>
			<div><FontAwesomeIcon icon={faEye} size={size} /> {idea.totalViews}</div>
			<div><FontAwesomeIcon icon={faComment} size={size} /> {idea.totalComments}</div>
			<div><FontAwesomeIcon icon={faThumbsUp} size={size} /> {idea.totalVotes} </div>
		</div>
	</>
};

export default IdeaStatisticsBar;
