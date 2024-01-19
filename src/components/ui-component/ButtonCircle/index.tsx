import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import type { IconProp } from '@fortawesome/fontawesome-svg-core';
import type { MouseEventHandler } from 'react';

interface PropsButtonCircle {
	icon: IconProp
	active?: boolean
	onClick?: MouseEventHandler<HTMLButtonElement>
	onlyOnceClick: boolean
	classActive?: string
	ideaViewClass?: boolean
	ideaCardClass: string
}

const ButtonCircle = ({ icon, active, onClick, onlyOnceClick,classActive, ideaViewClass, ideaCardClass }: PropsButtonCircle) => {
	return (
		<button className={`${active ? "text-primary" : `${ideaCardClass}`} ${classActive ?? ''} h-8 w-8 rounded-full m-1 max-sm:px-4 flex items-center justify-center ${ideaViewClass ? "shadow-lg" : "shadow-none bg-transparent"}`}
			onClick={onlyOnceClick && active ? () => false : onClick
			}>
			<FontAwesomeIcon icon={icon} size="sm" />
		</button>
	);
};

export default ButtonCircle;