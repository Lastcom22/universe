import { type ReactNode } from "react"

interface AdviceProps {
    advice:ReactNode
} 

export const Advice = ({advice}:AdviceProps) => {
    return <div className=" w-full py-10 mb-10 bg-[#fcf8e3] rounded-md text-[#8a6d3b] text-justify px-4 flex flex-row justify-start border-[#faebcc] border">
        <div className="flex flex-1">{advice}</div>
    </div>
} 

export default Advice