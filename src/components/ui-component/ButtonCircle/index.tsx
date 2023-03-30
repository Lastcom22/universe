import type { Idea, User, IdeaCategory, LifeCycle, Comment, IdeaToUser } from '@prisma/client';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import type { IconProp } from '@fortawesome/fontawesome-svg-core';

const ButtonCircle = ({icon}: {icon: IconProp}) => {

	return <span className="h-6 w-6 rounded-full m-1 text-secondary bg-white shadow-md px-3 py-2"><FontAwesomeIcon icon={icon} size="xs" /></span>
	
};

export default ButtonCircle;
