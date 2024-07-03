/* eslint-disable @typescript-eslint/no-unsafe-assignment */
import useExportIdeasInExpertArea, { type utilsPropsExelIdeasInExpertArea } from '@/hooks/exportIdeasInExpertArea';
import { Button, type ButtonProps, createSvgIcon } from '@mui/material';
import React from 'react';

const ExportIdeaaExpertAreaButton = (utils: utilsPropsExelIdeasInExpertArea) => {
  const { startExport, isFetching } = useExportIdeasInExpertArea(200, utils);

  const ExportIcon = createSvgIcon(
    <path d="M19 12v7H5v-7H3v7c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2v-7h-2zm-6 .67l2.59-2.58L17 11.5l-5 5-5-5 1.41-1.41L11 12.67V3h2z" />,
    'SaveAlt'
  );

  const buttonBaseProps: ButtonProps = {
    color: 'primary',
    size: 'small',
    startIcon: <ExportIcon />
  };

  return (
    <Button {...buttonBaseProps} onClick={startExport} disabled={isFetching}>
      {isFetching ? 'Exportando...' : 'Exportar Datos'}
    </Button>
  );
};

export default ExportIdeaaExpertAreaButton;
