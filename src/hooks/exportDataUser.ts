/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable react-hooks/exhaustive-deps */
import { useState, useEffect } from 'react';
import * as XLSX from 'xlsx';
import { api } from '@/utils/api';
import DateTimeFormat from '@/utils/dates/DateTimeFormat';
import { stripHtml } from '@/pages/admin/ideas';
import { type UserExtraField } from '@prisma/client';
import type { Formats, TranslationValues } from 'next-intl';
import { type UserInAdmin } from '@/pages/admin/users';

export type utilsPropsExel = {
  t: (key: string, values?: TranslationValues | undefined, formats?: Partial<Formats> | undefined) => string;
  userExtraFields: UserExtraField[];
  langUser: (string | undefined)[];
};

const useExportDataUser = (pageSize: number, utils: utilsPropsExel) => {
  const [page, setPage] = useState(0);
  const [allData, setAllData] = useState<UserInAdmin[]>([]);
  const [isExporting, setIsExporting] = useState(false);

  const { userExtraFields, langUser, t } = utils;

  const { data, isFetching } = api.users.getAllExportDataInAdmin.useQuery({ page, pageSize }, { enabled: isExporting });

  useEffect(() => {
    if (isExporting && data) {
      setAllData((prevData) => [...prevData, ...(data.users as UserInAdmin[])]);
      if (page < data.totalPages - 1) {
        setPage((prevPage) => prevPage + 1);
      } else {
        const finalData = allData.concat(data.users as UserInAdmin[]);
        exportToExcel(transformData(finalData));
        setIsExporting(false);
      }
    }
  }, [data, isExporting]);

  const transformData = (data: UserInAdmin[]) => {
    return data.map((item) => {
      const extraFieldsData = userExtraFields.reduce((acc, field) => {
        const userExtrafield = item.valueExtraFields?.find((f) => f.userExtraFieldId === field.id);
        acc[field.title] = stripHtml(userExtrafield?.value ?? '');
        return acc;
      }, {} as Record<string, string>);

      return {
        id: item.id,
        [t('username')]: item.name || '',
        'Total Ideas': item.totalIdeas,
        [t('grid.createdAt')]: DateTimeFormat(new Date(item.createdAt as unknown as number), langUser[1]),
        [t('titleVerified')]: item.confirmed ? 'SI' : 'NO',
        Email: item.email,
        [t('role')]: item.role?.name,
        [t('grid.name')]: item.details?.firstName,
        [t('grid.lastName')]: item.details?.firstLastName,
        [t('grid.expert')]: item.categories.map((c) => c.name).join(', '),
        [t('grid.updatedAt')]: DateTimeFormat(new Date(item.updatedAt as unknown as number), langUser[1]),
        [t('grid.emailVerified')]: DateTimeFormat(new Date(item.emailVerified as unknown as number), langUser[1]),
        [t('grid.country')]: item.details?.cities?.Countries?.name || '',
        [t('grid.city')]: item.details?.cities?.name || '',
        [t('grid.totalKarma')]: item.totalKarma,
        [t('grid.voted')]: item._count.HistoricVoted,
        [t('grid.votedRecivid')]: item.totalVoteInIdeas,
        [t('grid.comments')]: item._count.Comment,
        [t('grid.CommentResivid')]: item.totalCommentsInIdeas,
        ...extraFieldsData
      };
    });
  };

  const exportToExcel = (data: unknown[]) => {
    const worksheet = XLSX.utils.json_to_sheet(data);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Users');
    XLSX.writeFile(workbook, 'user_export.xlsx');
  };

  const startExport = () => {
    setIsExporting(true);
    setPage(0);
    setAllData([]);
  };

  return { startExport, isFetching };
};

export default useExportDataUser;
