import Image from "next/image"
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome"
import { type IconProp } from "@fortawesome/fontawesome-svg-core"
import { type ReactElement } from "react"

interface ImageTextCompProps {
    icon?: IconProp,
    title: string,
    description: string,
    description2: string,
    image: string
    children?: ReactElement | ReactElement[]
}

export const ImageTextComp = ({ icon, title, description, image, description2, children }: ImageTextCompProps) => {
    return <>
        <div className={`
        w-full rounded-md border-l-[6px] border-primary flex flex-row justify-between bg-neutral-200 pr-4`
        }>
            <div className="flex flex-1 m-4">
                <Image src={image} alt="Content Image" width={537} height={242} />
            </div>
            <div className="flex-1">
                <div className="flex flex-row pt-10 gap-4 pb-4">
                    {icon && <FontAwesomeIcon icon={icon} size="xl" />}
                    <h3>{title}</h3>
                </div>
                <p>{description}</p>
                <p className="py-3 mb-3">{description2}</p>
                {children}
            </div>
        </div>
    </>
}

export default ImageTextComp