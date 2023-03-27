import React, { ReactElement } from "react"
import Image from "next/image"

interface FeaturedIdeaProps {
    image?: string
    title: string
    description: string
    
}

export const FeaturedIdea = ({image, title, description,}: FeaturedIdeaProps) => {
    return <>
        <div className={`flex flex-col w-full text-center items-center py-2 mx-2`}>
            {image && <Image src={image} alt="Content Image" width={70} height={70} className="pb-3"/>}
            <h3 className="pb-4">{title}</h3>
            <p>{description}</p>
        </div>
        
    </>
} 

export default FeaturedIdea