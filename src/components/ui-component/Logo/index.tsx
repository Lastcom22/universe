import { env } from "@/env.mjs";
import Image from "next/image"

const logo = env.NEXT_PUBLIC_LOGO_HEADER;

const Logo = () => (
	<Image src={logo} alt="ideas4all" width={150} height={102} priority />
)

export default Logo