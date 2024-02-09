import { env } from "@/env.mjs";
import Image from "next/image"

const footerLogo = env.NEXT_PUBLIC_LOGO_FOOTER;

const FooterLogo = () => (
    <Image src={footerLogo} alt="ideas4all" width={180} height={102} priority />
)

export default FooterLogo;