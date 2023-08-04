import { type LifeCycleGroupView } from "."
import React from 'react'
import { faChevronRight } from "@fortawesome/free-solid-svg-icons"
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome"
import { type SizeProp } from "@fortawesome/fontawesome-svg-core"
import { type IconProp } from "@fortawesome/fontawesome-svg-core"

interface Props {
	currentCycle: string,
	groupCycles: LifeCycleGroupView[]
	detailView?: boolean,
	size?: SizeProp | undefined,
	avatarSize?: string,
	statusSize?: string,
	width?: boolean
}

const IdeaLifeCycle = ({ currentCycle, groupCycles, detailView, size, avatarSize, statusSize, width }: Props) => {
	return (
		<div className="flex flex-wrap flex-row items-center text-center basis-1/2 p-2 max-sm:ml-3">
			<div className={`${width ? 'w-1/4' : 'w-2/4'}`}>
				<div className={`${detailView ? `${avatarSize ?? "h-10 w-10 py-2 "}` : 'h-6 w-6'} rounded-full text-white bg-teal-600 m-1 text-center`}>A</div>
			</div>
			<div className={`${width ? 'w-3/4' : 'w-2/4'} flex flex-col`}>
				<p className="text-xs m-1 text-left">{currentCycle}</p>
				<div className="flex flex-wrap flex-row items-center ">
					{groupCycles.map((group, index) => {
						return (
							<div key={group?.id} className="flex flex-row align-center items-center">
								{group.lifeCycle.filter(life => life.name === currentCycle).length === 0
									&& <>
										<div className={`rounded-full m-1 ${group.lifeCycle.filter(life => life.name === currentCycle).length > 0 ? "bg-primary" : "bg-gray-500"} ${detailView ? 'h-4 w-4' : 'h-2 w-2'}`} title={`${group.name}`}></div>
										<div className="self-center text-xs text-slate-400 m-1">{index !== groupCycles.length - 1 ? <FontAwesomeIcon icon={faChevronRight as IconProp} size={size} /> : ''}</div>
									</>}
								{group.lifeCycle.filter(life => life.name === currentCycle).length > 0
									&& group.lifeCycle.map(life => {
										return (
											<React.Fragment key={life.id}>
												<div className={`rounded-full m-1 ${life.name === currentCycle ? "bg-primary" : "bg-gray-500"} ${detailView ? `${statusSize ?? "h-4 w-4 "}` : 'h-2 w-2'}`} title={`${life.name}`}></div>
												<div className="self-center text-xs text-slate-400 m-1">{index !== groupCycles.length - 1 ? <FontAwesomeIcon icon={faChevronRight as IconProp} size={size} /> : ''}</div>
											</React.Fragment>
										)
									})}
							</div>
						)
					})}
				</div>
			</div>

		</div>
	)
}

export default IdeaLifeCycle