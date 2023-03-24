import { IconProp } from "@fortawesome/fontawesome-svg-core"
import { type MouseEventHandler } from "react"
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome"

interface Props {
	label: string
	primary?: boolean
	onClick?: MouseEventHandler<HTMLButtonElement>
	icon?: IconProp
}

const Button = ({label, primary, onClick, icon}: Props) => {
	return <button className={`
		${primary ? 'bg-primary': 'bg-secondary'} 
		${primary ? 'hover:bg-accent-primary':'bg-accent-secondary'}
		text-white px-3 py-2 rounded  text-xs font-normal shadow-md shadow-slate-600

	`} 
		onClick={onClick}
	>{label}<span className="ml-2">{icon && <FontAwesomeIcon icon={icon}/>}</span></button>
}

export default Button