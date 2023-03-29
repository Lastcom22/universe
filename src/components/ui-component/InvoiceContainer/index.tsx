import React from "react"
import Image from "next/image"
import { ReactElement } from "react"

interface InvoiceContainerProps {
    image?: string
    children?: ReactElement | ReactElement[]
}

export const InvoiceContainer = ({ image, children }: InvoiceContainerProps) => {
    return <>
    <div className="w-full shadow-md shadow-slate-300">
        {image && <Image src={image} alt="Content Image" width={1280} height={300} className="w-full pb-3"/>}
        <div className="m-20">{children}</div>
    </div>
        
    </>
} 

export default InvoiceContainer