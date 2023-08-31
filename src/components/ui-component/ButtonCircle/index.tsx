import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import type { IconProp } from '@fortawesome/fontawesome-svg-core';
import type { MouseEventHandler } from 'react';

interface PropsButtonCircle {
	icon: IconProp
	active?: boolean
	onClick?: MouseEventHandler<HTMLButtonElement>
	onlyOnceClick: boolean
	ideaViewClass?: boolean
	ideaCardClass: string
}

const ButtonCircle = ({ icon, active, onClick, onlyOnceClick, ideaViewClass, ideaCardClass }: PropsButtonCircle) => {
	return (
		<button className={`${active ? "text-primary hover:cursor-no-drop" : `${ideaCardClass}`} h-8 w-8 rounded-full m-1 max-sm:px-4 flex items-center justify-center ${ideaViewClass ? "shadow-md" : "shadow-none bg-transparent"}`}
			onClick={onlyOnceClick && active ? () => false : onClick
			}>
			<FontAwesomeIcon icon={icon} size="sm" />
		</button>
	);
};

export default ButtonCircle;
