import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faEye, faComment, faThumbsUp, faLightbulb } from '@fortawesome/free-regular-svg-icons';
import type { Contest } from '@prisma/client';
import { type SizeProp } from '@fortawesome/fontawesome-svg-core';
import { useTranslations } from 'next-intl';
interface Props {
	contest: Contest, 
    textBlack?: boolean,
	size: SizeProp | undefined,
}

const ContestStatisticsBar = ({ contest, textBlack, size } : Props) => {
	const t = useTranslations('Contest');
	return <>
		<div className={ `
		${textBlack ? 'text-black':'text-white'}`}>
             <div className='mx-5 border-b pb-3'><FontAwesomeIcon icon={faLightbulb} size='xl'/> {t('ideaCounter')} {/*TODO insertar varliable nº Ideas*/}
             </div>
			 <div className='flex flex-1 flex-row justify-around pt-3'>
				<div><FontAwesomeIcon icon={faEye} size={size} /> {contest.totalViews}</div>
				<div><FontAwesomeIcon icon={faComment} size={size} /> {contest.totalComments}</div>
				<div><FontAwesomeIcon icon={faThumbsUp} size={size} /> {contest.totalVotes} </div>
			</div>
		</div>
	</>
};

export default ContestStatisticsBar;
