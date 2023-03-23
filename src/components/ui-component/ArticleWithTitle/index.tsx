import { ReactElement } from "react"

interface Props {
    title: String
    children?: ReactElement | ReactElement[]
} 
const ArticleWithTitle = ({title,children}: Props) => {
    return <>
    <div className={`w-full`}>
        <h1 className={`border-b mb-5 pb-5`}>{title}</h1>

        {children}
    </div>
    </>
} 

export default ArticleWithTitle