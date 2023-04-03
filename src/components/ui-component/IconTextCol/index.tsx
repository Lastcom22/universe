import React, { ReactElement } from "react"
import Image from "next/image"

interface IconTextColProps {
    image?: string
    title: string
    description?: string
    
}

export const IconTextCol = ({image, title, description,}: IconTextColProps) => {
    return <>
        <div className={`flex flex-col w-full text-center items-center py-2 mx-2`}>
            {image && <Image src={image} alt="Content Image" width={70} height={70} className="pb-3"/>}
            <h3 className="pb-4">{title}</h3>
            <p>{description}</p>
        </div>
        
    </>
} 

export default IconTextCol