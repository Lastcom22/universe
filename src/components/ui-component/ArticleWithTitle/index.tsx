import { type ReactElement } from "react"

interface Props {
    title: string
    children?: ReactElement | ReactElement[]
} 
const ArticleWithTitle = ({title,children}: Props) => {
    return <>
    <div className={`w-full`}>
        <h2 className={`border-b mb-5 pb-5`}>{title}</h2>

        {children}
    </div>
    </>
} 

export default ArticleWithTitle