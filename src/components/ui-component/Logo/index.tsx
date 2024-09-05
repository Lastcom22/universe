import { env } from '@/env.mjs';
import Image from 'next/image';

const logo = env.NEXT_PUBLIC_LOGO_HEADER;
const isBpd = env.NEXT_PUBLIC_CONFIG_CLIENT === 'universe_bpd';

const dimensions = {
  width: isBpd ? 190 : 150,
  height: isBpd ? 120 : 102
};

const Logo = () => <Image src={logo} alt="ideas4all" width={dimensions.width} height={dimensions.height} priority />;

export default Logo;
