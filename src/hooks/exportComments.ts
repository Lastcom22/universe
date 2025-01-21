/* eslint-disable react-hooks/exhaustive-deps */
import { useEffect, useState } from 'react';
import type { Formats, TranslationValues } from 'next-intl';
import { format } from 'date-fns';
import * as XLSX from 'xlsx';

import { type FullComment } from '@/pages/admin/comments';
import { api } from '@/utils/api';
import DateTimeFormat from '@/utils/dates/DateTimeFormat';

export type utilsPropsExel = {
  t: (key: string, values?: TranslationValues | undefined, formats?: Partial<Formats> | undefined) => string;
  langUser: (string | undefined)[];
};

const useExportComments = (pageSize: number, utils: utilsPropsExel) => {
  const [page, setPage] = useState(0);
  const [allData, setAllData] = useState<FullComment[]>([]);
  const [isExporting, setIsExporting] = useState(false);

  const { langUser, t } = utils;

  const { data, isFetching } = api.comment.getAllExportDataInAdmin.useQuery({ page, pageSize }, { enabled: isExporting });

  useEffect(() => {
    if (isExporting && data) {
      setAllData((prevData) => [...prevData, ...data.comments]);
      if (page < data.totalPages - 1) {
        setPage((prevPage) => prevPage + 1);
      } else {
        const finalData = allData.concat(data.comments);
        exportToExcel(transformData(finalData));
        setIsExporting(false);
      }
    }
  }, [data, isExporting]);

  const transformData = (data: FullComment[]) => {
    return data.map((item) => {
      return {
        id: item.id,
        [t('Comment')]: item.body || '',
        [t('idea')]: item.idea?.title || '',
        [t('user')]: item.user?.email || '',
        [t('isContribution')]: item.isContribution || '',
        ['Fecha de creación']: DateTimeFormat(new Date(item.createdAt as unknown as number), langUser[1])
      };
    });
  };

  const exportToExcel = (data: unknown[]) => {
    const worksheet = XLSX.utils.json_to_sheet(data);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Comments');

    const currentDate = format(new Date(), 'yyyy-MM-dd');
    const fileName = `comments_export_${currentDate}.xlsx`;

    XLSX.writeFile(workbook, fileName);
  };

  const startExport = () => {
    setIsExporting(true);
    setPage(0);
    setAllData([]);
  };

  return { startExport, isFetching };
};

export default useExportComments;
