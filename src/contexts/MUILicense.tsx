import type React from 'react';
import { LicenseInfo } from '@mui/x-license-pro';
import { env } from '@/env.mjs';

const MuiLicense = ({ children }: { children: React.ReactNode }) => {
  LicenseInfo.setLicenseKey(env.NEXT_PUBLIC_MUI_LICENCE);

  return children;
};

export default MuiLicense;
