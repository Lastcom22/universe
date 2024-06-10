import { useState, useEffect } from 'react';
import * as XLSX from 'xlsx';
import { api } from '@/utils/api'; // Ajusta esto según tu configuración

const useExportData = (pageSize: number) => {
  const [page, setPage] = useState(0);
  const [allData, setAllData] = useState([]);
  const [isExporting, setIsExporting] = useState(false);

  const { data, isFetching } = api.ideas.getAllInAdminPaginated.useQuery(
    { page, pageSize },
    { enabled: isExporting }
  );

  useEffect(() => {
    if (isExporting && data) {
      setAllData((prevData) => [...prevData, ...data.ideas]);
      if (page < data.totalPages - 1) {
        setPage((prevPage) => prevPage + 1);
      } else {
        exportToExcel(allData.concat(data.ideas));
        setIsExporting(false);
      }
    }
  }, [data, isExporting]);

  const exportToExcel = (data) => {
    const worksheet = XLSX.utils.json_to_sheet(data);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Ideas');
    XLSX.writeFile(workbook, 'ideas_export.xlsx');
  };

  const startExport = () => {
    setIsExporting(true);
    setPage(0);
    setAllData([]);
  };

  return { startExport, isFetching };
};

export default useExportData;
