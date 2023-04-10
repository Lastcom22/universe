import { type IconProp } from "@fortawesome/fontawesome-svg-core"
import { type MouseEventHandler } from "react"
import { type FontAwesomeIcon } from "@fortawesome/react-fontawesome"

interface Props {
	label: string
	primary?: boolean
  	disabled?: boolean;
	onClick?: MouseEventHandler<HTMLButtonElement>
	icon?: IconProp
	largeBtn?: boolean
	fullW? : boolean
}

const Button = ({label, primary, disabled, onClick, icon, largeBtn, fullW}: Props) => {
	return <button className={`
    ${disabled ? 'bg-slate-300' : primary ? 'bg-primary' : 'bg-secondary'} 
		${disabled ? 'hover:bg-slate-300' : primary ? 'hover:bg-accent-primary' : 'bg-accent-secondary'}
		${largeBtn ? 'w-80' : ''}
		${fullW ? 'w-full' : ''}
		text-white px-3 py-2 rounded  text-xs font-normal shadow-md shadow-slate-600

	`} 
		onClick={onClick}
	>{label}<span className="ml-2">{icon && <FontAwesomeIcon icon={icon}/>}</span></button>
}

export default Button
