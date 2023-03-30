const IdeaLifeCycle = ({currentCycle}: {currentCycle: string}) => {
	return (
		<div className="flex flex-row items-center text-center border-l basis-1/2 p-2">
			<span className="h-6 w-6 rounded-full text-white bg-slate-300 m-1">A</span>
			<p className="text-xs">{currentCycle}</p>
		</div>
	)
}

export default IdeaLifeCycle