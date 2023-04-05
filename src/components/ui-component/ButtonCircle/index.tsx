import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import type { IconProp } from '@fortawesome/fontawesome-svg-core';
import type { MouseEventHandler } from 'react';

interface PropsButtonCircle {
	icon: IconProp
	active?: boolean
	onClick?: MouseEventHandler<HTMLButtonElement>
	onlyOnceClick: boolean
}

const ButtonCircle = ({icon, active, onClick, onlyOnceClick}: PropsButtonCircle) => {
    //${disabled ? 'bg-slate-300' : primary ? 'bg-primary' : 'bg-secondary'} 
	return (
		<button className={`${active ? "bg-primary text-white" : "bg-white text-secondary"} h-8 w-8 rounded-full m-1  hover:bg-secondary hover:text-white shadow-md shadow-md `} 
		onClick={onlyOnceClick && active ? ()=> false : onClick }>
			<FontAwesomeIcon icon={icon} size="sm" />
		</button>
	);
};

export default ButtonCircle;
