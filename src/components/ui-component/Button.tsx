import { type MouseEventHandler } from "react"

interface Props {
	label: string
	primary?: boolean
	onClick?: MouseEventHandler<HTMLButtonElement>
}

const Button = ({label, primary, onClick}: Props) => {
	return <button className={`
		${primary ? 'bg-primary': 'bg-secondary'} 
		${primary ? 'hover:bg-accent-primary':'bg-accent-secondary'}
		text-white px-3 py-2 rounded  text-xs font-normal shadow-md shadow-slate-600

	`} 
		onClick={onClick}
	>{label}</button>
}

export default Button