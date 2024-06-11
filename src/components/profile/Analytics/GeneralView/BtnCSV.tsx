import { Button } from '@mui/material';
import { format } from 'date-fns';
import { useTranslations } from 'next-intl';
import * as XLSX from 'xlsx';
import CloudDownloadIcon from '@mui/icons-material/CloudDownload';

const GeneralViewCSV: React.FC<{ columnsCSV: string[][]; startDate: Date; endDate: Date }> = ({ columnsCSV, endDate, startDate }) => {
  // Crear la matriz para el informe CSV
  const csvData = columnsCSV;

  const t = useTranslations('Analytics.ParticipationAndTalentConten.csv');

  const downloadCsv = () => {
    // Iterar sobre cada columna de csvData
    for (let columnIndex = 1; columnIndex < csvData.length; columnIndex++) {
      // Calcular la suma de la columna
      const columnSum = csvData[columnIndex]?.reduce((acc, value) => {
        const numericValue = parseInt(value, 10) || 0; // Convertir a número, considerando valores no numéricos como 0
        return acc + numericValue;
      }, 0);

      // Agregar la suma al final de la columna
      csvData[columnIndex]?.push(columnSum?.toString() ?? '0');
    }

    const ws = XLSX.utils.aoa_to_sheet(csvData);
    // Ajustar el estilo de las celdas
    ws['!cols'] = [
      { width: 30 } // Ancho de la columna para 'Fecha'
    ];
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'general_view');

    XLSX.writeFile(wb, `general_view_${format(new Date(startDate), 'yyyy-MM-dd')}_${format(new Date(endDate), 'yyyy-MM-dd')}.xlsx`, {
      compression: true
    });
  };

  return (
    <>
      <div className="flex justify-end">
        <Button variant="outlined" startIcon={<CloudDownloadIcon />} onClick={downloadCsv}>
          {t('download')}
        </Button>
      </div>
    </>
  );
};

export default GeneralViewCSV;
