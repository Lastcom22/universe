import { format } from 'date-fns';
import Button from '@mui/material/Button';
import CloudDownloadIcon from '@mui/icons-material/CloudDownload';
import * as XLSX from 'xlsx';
import { useTranslations } from 'next-intl';

interface ParticipationAndTalentPropsCSV {
  dataCSV: string[][];
  startDate: Date;
  endDate: Date;
}

const ParticipationAndTalentCSV: React.FC<ParticipationAndTalentPropsCSV> = ({ endDate, startDate, dataCSV }) => {
  const t = useTranslations('Analytics.ParticipationAndTalentConten.csv');

  // Crear la matriz para el informe CSV
  const csvData = dataCSV;

  const downloadCSV = () => {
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
    XLSX.utils.book_append_sheet(wb, ws, 'participation_and_talent');

    XLSX.writeFile(
      wb,
      `participation_and_talent_${format(new Date(startDate), 'yyyy-MM-dd')}_${format(new Date(endDate), 'yyyy-MM-dd')}.xlsx`,
      { compression: true }
    );
  };

  return (
    <>
      <div className="flex justify-end">
        <Button variant="outlined" startIcon={<CloudDownloadIcon />} onClick={downloadCSV}>
          {t('download')}
        </Button>
      </div>
    </>
  );
};

export default ParticipationAndTalentCSV;
