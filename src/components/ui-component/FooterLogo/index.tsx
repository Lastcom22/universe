import { env } from '@/env.mjs';
import Image from 'next/image';

const footerLogo = env.NEXT_PUBLIC_LOGO_FOOTER;
const footerSecondary = env.NEXT_PUBLIC_LOGO_FOOTER_SECONDARY;
const isUc3m = env.NEXT_PUBLIC_CONFIG_CLIENT === 'universe_uc3m';
const isSgs = env.NEXT_PUBLIC_CONFIG_CLIENT === 'universe_sgs';

const FooterLogo = () => {
  if (!footerLogo || isSgs) return <></>;
  const small = footerLogo.includes('rtve');
  return (
    <div className={`flex items-center justify-center ${isUc3m ? 'w-[400px]' : ''} ${footerSecondary ? 'w-72' : ''}`}>
      <div className={`${small ? 'mx-auto w-1/2' : ''} `}>
        <Image
          src={footerLogo}
          alt="ideas4all"
          width={isUc3m ? 900 : 180}
          height={isUc3m ? 900 : 102}
          priority
          className={`object-cover ${isUc3m ? ' h-7 w-96' : ''}`}
        />
      </div>
      {footerSecondary && (
        <div className={`${small ? 'mx-auto w-1/2' : ''} `}>
          <Image src={footerSecondary} alt="ideas4all" width={180} height={102} priority className="object-cover" />
        </div>
      )}
    </div>
  );
};

export default FooterLogo;
