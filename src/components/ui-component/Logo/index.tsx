import Image from "next/image"

const logo = '/assets/images/logo.png';

const Logo = () => (
	<Image src={logo} alt="ideas4all" width={483} height={102} priority/>
)

export default Logo