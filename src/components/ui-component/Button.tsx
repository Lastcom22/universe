
interface Props {
	label: string
	primary?: boolean
}

const Button = ({label, primary}: Props) => {
	return <button className={`
	${primary ? 'bg-primary': 'bg-secondary'} 
	${primary ? 'hover:bg-accent-primary':'bg-accent-secondary'}
	text-white px-3 py-1 rounded  text-sm font-light shadow-md shadow-slate-600
	`}>{label}</button>
}

export default Button