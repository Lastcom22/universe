import useExportData from '@/hooks/exportdata';
import React from 'react';

const ExportButton = () => {
  const { startExport, isFetching } = useExportData(3);

  return (
    <button onClick={startExport} disabled={isFetching}>
      {isFetching ? 'Exportando...' : 'Exportar Datos'}
    </button>
  );
};

export default ExportButton;
