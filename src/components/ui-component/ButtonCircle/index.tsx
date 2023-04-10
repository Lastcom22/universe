import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import type { IconProp } from '@fortawesome/fontawesome-svg-core';


const ButtonCircle = ({icon, active}: {icon: IconProp, active: boolean}) => {
    //${disabled ? 'bg-slate-300' : primary ? 'bg-primary' : 'bg-secondary'} 
    console.log(active)
	return (
		<span className={`${active ? "bg-primary text-white" : "bg-white text-secondary"} h-6 w-6 rounded-full m-1  hover:bg-secondary hover:text-white px-2 py-1 shadow-md `} >
			<FontAwesomeIcon icon={icon} size="sm" />
		</span>
	);
};

export default ButtonCircle;
