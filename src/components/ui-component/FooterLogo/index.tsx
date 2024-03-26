import { env } from '@/env.mjs';
import Image from 'next/image';

const footerLogo = env.NEXT_PUBLIC_LOGO_FOOTER;
const footerSecondary = env.NEXT_PUBLIC_LOGO_FOOTER_SECONDARY;

const FooterLogo = () => {
  if (!footerLogo) return <></>;
  const small = footerLogo.includes('rtve');
  return (
    <div className={`${small ? 'mx-auto w-1/2' : ''}`}>
      <Image src={footerLogo} alt="ideas4all" width={180} height={102} priority className="object-cover" />
      {footerSecondary && (
        <Image src={footerSecondary} alt="ideas4all" width={180} height={102} priority className="object-cover" />
      )}
    </div>
  );
};

export default FooterLogo;
