import { env } from '@/env.mjs';
import Image from 'next/image';

const footerLogo = env.NEXT_PUBLIC_LOGO_FOOTER;
const logoFooterSecondary = env.NEXT_PUBLIC_LOGO_FOOTER_SECONDARY;
const isSgs = env.NEXT_PUBLIC_CONFIG_CLIENT === 'universe_sgs';

const FooterLogo = () => {
  if (!footerLogo || isSgs) return null;
  return (
    <div className={`flex items-center justify-center ${logoFooterSecondary ? 'w-72' : ''}`}>
      <div>
        <Image
          src={footerLogo}
          alt="ideas4all"
          width={ 180}
          height={ 102}
          priority
          className={`object-cover`}
        />
      </div>
      {logoFooterSecondary && (
        <div>
          <Image src={logoFooterSecondary} alt="ideas4all" width={180} height={102} priority className="object-cover" />
        </div>
      )}
    </div>
  );
};

export default FooterLogo;
