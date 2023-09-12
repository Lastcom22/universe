import Image from "next/image"

const footerLogo = '/assets/images/logo.png';

const FooterLogo = () => (
    <Image src={footerLogo} alt="ideas4all" width={483} height={102} priority />
)

export default FooterLogo;