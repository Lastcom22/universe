import { ReactElement } from "react"
import Image from "next/image"

interface TitleWithSubtitleProps {
    Title: string
    Subtitle: string
} 
export const TitleWithSubtitle = ({Title, Subtitle}:TitleWithSubtitleProps) => {
    return <>
    <div className="w-full justify-center text-black py-5">
        <h3 className="mb-6">{Title}</h3>
        <h4>{Subtitle}</h4>
    </div>
    </>
} 

export default TitleWithSubtitle