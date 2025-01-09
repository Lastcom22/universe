/* eslint-disable @typescript-eslint/no-non-null-assertion */
/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable react-hooks/exhaustive-deps */
import { useState, useEffect, useMemo } from 'react';
import * as XLSX from 'xlsx';
import { api } from '@/utils/api';
import DateTimeFormat from '@/utils/dates/DateTimeFormat';
import { stripHtml } from '@/pages/admin/ideas';
import type { ContestToLanguage, RoomToLanguage, UserExtraField } from '@prisma/client';
import type { Formats, TranslationValues } from 'next-intl';
import { type UserInAdmin } from '@/pages/admin/users';
import { usePathname } from 'next/navigation';
import { format } from 'date-fns';

export type utilsPropsExel = {
  t: (key: string, values?: TranslationValues | undefined, formats?: Partial<Formats> | undefined) => string;
  userExtraFields: UserExtraField[];
  langUser: (string | undefined)[];
};

type UserDataExport = UserInAdmin & {
  totalViewInIdeas?: number;
  contestsParticipated?: string[];
  contests?: { contestInfo: ContestToLanguage[] }[];
  rooms?: { roomInfo: RoomToLanguage[] }[];
} 

const useExportDataUser = (pageSize: number, utils: utilsPropsExel) => {
  const [page, setPage] = useState(0);
  const pathname = usePathname();
  const [allData, setAllData] = useState<UserDataExport[]>([]);
  const [isExporting, setIsExporting] = useState(false);

  const { userExtraFields, langUser, t } = utils;

  const { data, isFetching } = api.users.getAllExportDataInAdmin.useQuery({ page, pageSize }, { enabled: isExporting });

  useEffect(() => {
    if (isExporting && data) {
      setAllData((prevData) => [...prevData, ...(data.users as UserDataExport[])]);
      if (page < data.totalPages - 1) {
        setPage((prevPage) => prevPage + 1);
      } else {
        const finalData = allData.concat(data.users as UserDataExport[]);
        exportToExcel(transformData(finalData));
        setIsExporting(false);
      }
    }
  }, [data, isExporting]);

  const basePath = useMemo(() => window.location.href.replace(pathname, ''), [pathname]);

  const transformData = (data: UserDataExport[]) => {
    return data.map((item) => {
      const extraFieldsData = userExtraFields.reduce((acc, field) => {
        const userExtrafield = item.valueExtraFields?.find((f) => f.userExtraFieldId === field.id);
        acc[field.title] = stripHtml(userExtrafield?.value ?? '');
        return acc;
      }, {} as Record<string, string>);

      return {
        id: item.id,
        [t('username')]: item.name || '',
        [t('grid.name')]: item.details?.firstName || '',
        [t('grid.lastName')]: item.details?.firstLastName || '',
        Email: item.email || '',
        [t('role')]: item.role?.name || '',
        [t('grid.expert')]: [
          ...item.categories.map((c) => `Categoria- ${c.name}`),
          ...item.contests!.map((contest) => `Concurso- ${contest.contestInfo[0]?.title || ''}`)
        ].join(', '),
        [t('grid.createdAt')]: DateTimeFormat(new Date(item.createdAt as unknown as number), langUser[1]),
        [t('grid.updatedAt')]: DateTimeFormat(new Date(item.updatedAt as unknown as number), langUser[1]),
        [t('grid.emailVerified')]: item.emailVerified ? DateTimeFormat(new Date(item.emailVerified as unknown as number), langUser[1]) : '',
        [t('grid.lastConnection')]: item.lastConnectionAt ? DateTimeFormat(new Date(item.lastConnectionAt as unknown as number), langUser[1]) : '',
        [t('grid.views')]: item.totalViewInIdeas,
        [t('grid.country')]: item.details?.cities?.Countries?.name || '',
        [t('grid.city')]: item.details?.cities?.name || '',
        [t('grid.totalKarma')]: item.totalKarma,
        'Total Ideas': item.totalIdeas,
        [t('grid.TotalContests')]: item.contestsParticipated!.length || '0',
        [t('grid.voted')]: item._count.HistoricVoted,
        [t('grid.votedRecivid')]: item.totalVoteInIdeas,
        [t('grid.comments')]: item._count.Comment,
        [t('grid.CommentResivid')]: item.totalCommentsInIdeas,
        [t('grid.contest')]: item.contestsParticipated!.map((c)=> c).join(', '),
        [t('grid.room')]: item.rooms!.map((r)=> r.roomInfo[0]?.name).join(', '),
        [t('grid.urlActivation')]: item.confirmed ? 'Usuario confirmado' : `${basePath}/activate/${item.id}`,
        [t('grid.bio')]: item.details?.bio || '',
        [t('grid.web')]: item.details?.web || '',
        ...extraFieldsData
      };
    });
  };

  const exportToExcel = (data: unknown[]) => {
    const worksheet = XLSX.utils.json_to_sheet(data);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Users');
    
    const currentDate = format(new Date(), 'yyyy-MM-dd');
    const fileName = `user_export_${currentDate}.xlsx`;

    XLSX.writeFile(workbook, fileName);
  };

  const startExport = () => {
    setIsExporting(true);
    setPage(0);
    setAllData([]);
  };

  return { startExport, isFetching };
};

export default useExportDataUser;
