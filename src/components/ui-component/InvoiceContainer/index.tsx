import React from "react"
import Image from "next/image"
import { ReactElement } from "react"

interface InvoiceContainerProps {
    image?: string
    children?: ReactElement | ReactElement[]
}

export const InvoiceContainer = ({ image, children }: InvoiceContainerProps) => {
    return <>
    <div className="w-full">

        {image && <Image src={image} alt="Content Image" width={70} height={70} className="pb-3"/>}
        {children}
    </div>
        
    </>
} 

export default InvoiceContainer