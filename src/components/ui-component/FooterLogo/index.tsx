import Image from "next/image"

const footerLogo = '/assets/images/footer-logo.png';

const FooterLogo = () => (
    <Image src={footerLogo} alt="ideas4all" width={180} height={102} priority />
)

export default FooterLogo;