import { env } from '@/env.mjs';
import Image from 'next/image';

const footerLogo = env.NEXT_PUBLIC_LOGO_FOOTER;

const small = footerLogo.includes('rtve');

const FooterLogo = () => (
  <div className={`${small ? 'w-1/2 mx-auto' : ''}`}>
    <Image src={footerLogo} alt="ideas4all" width={180} height={102} priority className="object-cover" />
  </div>
);

export default FooterLogo;
