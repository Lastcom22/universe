import type React from 'react';
import { LicenseInfo } from '@mui/x-license-pro';
import { env } from '@/env.mjs';

const MuiLicense = ({ children }: { children: React.ReactNode }): JSX.Element | null => {
  LicenseInfo.setLicenseKey(env.NEXT_PUBLIC_MUI_LICENCE);
  if (children && typeof children === 'object') {
    return children as JSX.Element;
  }
  return null;
};
export default MuiLicense;
