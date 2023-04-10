/* eslint-disable @typescript-eslint/no-explicit-any */
import React from 'react';
import { LicenseInfo } from '@mui/x-license-pro';
import { env } from '@/env.mjs';

const MuiLicense: React.FC<{ children: any }> = ({ children }) => {
  LicenseInfo.setLicenseKey(env.NEXT_PUBLIC_MUI_LICENCE);

  return <>{children}</>;
};

export default MuiLicense;
