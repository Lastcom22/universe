import React, { ReactElement } from "react"


interface ArticleElementListProps {
    variant?: boolean,
    children?: ReactElement | ReactElement[]
}

export const ArticleElementList = ({variant, children}: ArticleElementListProps) => {
    return <>
        <div className={`
        ${variant ? 'bg-white text-black':'bg-primary text-white'} 
        w-full rounded-md px-5 py-2 border border-primary flex flex-row gap-2 justify-between mb-5`
    }>
    {children}
    </div>
    </>
} 

export default ArticleElementList