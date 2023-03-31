import type { Idea, User, IdeaCategory, LifeCycle, Comment, IdeaToUser } from '@prisma/client';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import type { IconProp } from '@fortawesome/fontawesome-svg-core';
import { useState } from 'react';


const ButtonCircle = ({icon, active}: {icon: IconProp, active: boolean}) => {
    //${disabled ? 'bg-slate-300' : primary ? 'bg-primary' : 'bg-secondary'} 
    console.log(active)
	return (
		<span className={`${active ? "bg-primary text-white" : "bg-white text-secondary"} h-6 w-6 rounded-full m-1  hover:bg-secondary hover:text-white shadow-md px-2 py-1 shadow-md `} >
			<FontAwesomeIcon icon={icon} size="sm" />
		</span>
	);
};

export default ButtonCircle;
