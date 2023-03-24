import React, { ReactElement } from "react"
import Image from "next/image"


interface ArticleContentProps {
    image?: string
    children?: ReactElement | ReactElement[]
    title: string
    description: string
}

export const ArticleContent = ({image, title, description}: ArticleContentProps) => {
    return <>
        <div className={`
        flex flex-col flex-1`
    }>
        <div className={`
        flex flex-row my-4 gap-2`
        }>
            <div className="pt-3 flex-none">
                {image && <Image src={image} alt="Content Image" width={70} height={70} />}
            </div>
            <div className={
                `flex flex-col mx-5 flex-1`
            }>
                <h3 className="pb-5">{title}</h3>
                <p>{description}</p>
            </div>
        </div>

    </div>

    </>
} 

export default ArticleContent