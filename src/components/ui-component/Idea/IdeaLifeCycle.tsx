import { LifeCycleGroupView } from "."
import { faChevronRight } from "@fortawesome/free-solid-svg-icons"
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome"

const IdeaLifeCycle = ({currentCycle, groupCycles}: {currentCycle: string, groupCycles:LifeCycleGroupView[]}) => {
	return (
		<div className="flex flex-wrap flex-row place-content-around items-center text-center basis-1/2 p-2">
			<div className="w-14">
				<div className="h-10 w-10 rounded-full text-white bg-teal-600 m-1 text-center py-2">A</div>
			</div>
			<div className="flex flex-col">
				<p className="text-xs m-1 align-text-left">{currentCycle}</p>
				<div className="flex flex-wrap flex-row place-content-stretch">
					{groupCycles?.map((life, l) => {
						return(
							<div key={life.lifeCycle[0]?.id} className="flex flex-row align-center">
								<div className={`w-4 h-4 rounded-full m-1 ${currentCycle == life.lifeCycle[0]?.name ? "bg-green-500" : "bg-gray-500"}`}></div>
								<div className="self-center text-xs text-slate-400 m-1">{l !== groupCycles.length - 1 ? <FontAwesomeIcon icon={faChevronRight} size="sm" /> : ''}</div>
							</div>
						)
					})}
				</div>
			</div>
			
		</div>
	)
}

export default IdeaLifeCycle