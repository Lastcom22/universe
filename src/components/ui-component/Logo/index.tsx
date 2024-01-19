import Image from "next/image"

const logo = '/assets/images/logo.png';

const Logo = () => (
	<Image src={logo} alt="ideas4all" width={150} height={102} priority />
)

export default Logo