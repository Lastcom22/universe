import { LifeCycleGroupView } from "."

const IdeaLifeCycle = ({currentCycle, groupCycles}: {currentCycle: string, groupCycles:LifeCycleGroupView[]}) => {
	return (
		<div className="flex flex-wrap flex-row place-content-around items-center text-center border-l basis-1/2 p-2">
			<div className="w-14">
				<span className="h-4 w-6 rounded-full text-white bg-teal-600 p-2 m-1">A</span>
			</div>
			<div className="flex flex-col">
				<p className="text-xs">{currentCycle}</p>
				<div className="flex flex-wrap flex-row place-content-around gap-2">
					{groupCycles?.map((life, l) => {
						if (currentCycle == life.lifeCycle[0]?.name) {
							return <div key={l} className="w-4 h-4 rounded-full bg-green-500"></div>
						}else {
							return <div key={l} className="w-4 h-4 rounded-full bg-gray-500"></div>
						}
					})}
				</div>
			</div>
		</div>
	)
}

export default IdeaLifeCycle