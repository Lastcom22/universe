import { type ReactElement } from "react"

interface Props {
    title: string
    children?: ReactElement | ReactElement[]
}
const ArticleWithTitle = ({ title, children }: Props) => {
    return <>
        <div className={`w-full`}>
            <h2 className={`sm:border-b mb-5 pb-5 text-orange-400 md:text-blue-400 lg:text-black`}>{title}</h2>

            {children}
        </div>
    </>
}

export default ArticleWithTitle