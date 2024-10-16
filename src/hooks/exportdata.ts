/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable react-hooks/exhaustive-deps */
import { useState, useEffect } from 'react';
import * as XLSX from 'xlsx';
import { api } from '@/utils/api';
import { type FullIdea } from '@/components/ui-component/Admin/ExpertArea/RevisionModal';
import useAverageIdeaRevisions from './useAverageIdeaRevisions';
import DateTimeFormat from '@/utils/dates/DateTimeFormat';
import { stripHtml } from '@/pages/admin/ideas';
import type { UserExtraField, IdeaExtraField } from '@prisma/client';
import type { Formats, TranslationValues } from 'next-intl';
import { format } from 'date-fns';

export type utilsPropsExel = {
  t: (key: string, values?: TranslationValues | undefined, formats?: Partial<Formats> | undefined) => string;
  ideaExtraFields: IdeaExtraField[];
  userExtraFields: UserExtraField[]
  langUser: (string | undefined)[];
  basePath: string;
};

const useExportData = (pageSize: number, utils: utilsPropsExel) => {
  const [page, setPage] = useState(0);
  const [allData, setAllData] = useState<FullIdea[]>([]);
  const [isExporting, setIsExporting] = useState(false);
  const calcAverage = useAverageIdeaRevisions();

  const { basePath, ideaExtraFields, userExtraFields, langUser, t } = utils;

  const averageViability = (idea: FullIdea) => {
    const { viabilityAverage } = calcAverage(idea);
    return !isNaN(viabilityAverage ?? NaN) ? viabilityAverage : 0;
  };

  const averageTech = (idea: FullIdea) => {
    const { techAverage } = calcAverage(idea);
    return !isNaN(techAverage ?? NaN) ? techAverage : 0;
  };

  const formatTags = (idea: FullIdea) => {
    const tags = idea.tags ?? [];
    const tagsName = tags.map((c) => c.name).join(', ');
    return tagsName;
  };

  const { data, isFetching } = api.ideas.getAllInAdminPaginated.useQuery({ page, pageSize }, { enabled: isExporting });

  useEffect(() => {
    if (isExporting && data) {
      setAllData((prevData) => [...prevData, ...(data.ideas as FullIdea[])]);
      if (page < data.totalPages - 1) {
        setPage((prevPage) => prevPage + 1);
      } else {
        const finalData = allData.concat(data.ideas as FullIdea[]);
        exportToExcel(transformData(finalData));
        setIsExporting(false);
      }
    }
  }, [data, isExporting]);

  const transformData = (data: FullIdea[]) => {
    return data.map((item) => {
      const extraFieldsData = ideaExtraFields.reduce((acc, field) => {
        const ideaExtrafield = item.valueExtraField?.find((f) => f.ideaExtraFieldId === field.id);
        acc[field.title] = stripHtml(ideaExtrafield?.value ?? '');
        return acc;
      }, {} as Record<string, string>);

      const extraFieldsUserData = userExtraFields.reduce((acc, field) => {
        const ideaExtrafield = item.createdBy?.valueExtraFields?.find((f) => f.userExtraFieldId === field.id);
        acc[field.title] = stripHtml(ideaExtrafield?.value ?? '');
        return acc;
      }, {} as Record<string, string>);

      return {
        id: item.id,
        [t('grid.title')]: item.title || '',
        [t('grid.createdBy')]: item.createdBy.name || '',
        [t('grid.email')]: item.createdBy.email || '',
        [t('grid.NameUser')]: item.createdBy.details?.firstName || '',
        [t('grid.lastname')]: item.createdBy.details?.firstLastName || '',
        [t('grid.city')]: item.createdBy.details?.cities?.name || '',
        [t('grid.country')]: item.createdBy.details?.cities?.Countries?.name || '',
        [t('grid.category')]: item.category?.name || '',
        Comentarios: item.totalComments,
        'Total Votos': item.totalVotes,
        [t('grid.status')]: item.status.name || '',
        [t('grid.bag')]: item.bag?.bagInfo?.find((r) => r.languageId === langUser[0])?.name ?? item.bag?.bagInfo?.[0]?.name ?? '',
        [t('grid.contest')]:
        item.ideaToContest?.[0]?.contest.contestInfo.find((c) => c.languageId === langUser[0])?.title ??
        item.ideaToContest?.[0]?.contest.contestInfo[0]?.title ??
        '',
        [t('grid.Room')]: item.Room?.roomInfo.find((r) => r.languageId === langUser[0])?.name ?? item.Room?.roomInfo[0]?.name ?? '',
        Tags: formatTags(item),
        [t('grid.tag')]: item.tag?.name || '',
        [t('grid.views')]: item.totalViews,
        [t('grid.featured')]: item.featured,
        AverageTech: averageTech(item),
        AverageViability: averageViability(item),
        [t('grid.createdAt')]: DateTimeFormat(new Date(item.createdAt as unknown as number), langUser[1]),
        [t('grid.updatedAt')]: DateTimeFormat(new Date(item.updatedAt as unknown as number), langUser[1]),
        [t('grid.attachment')]: !!item.attachments.length,
        [t('grid.roi')]: item.ROI,
        [t('grid.url')]: `${basePath}/ideas/${item.id}/view`,
        [t('grid.body')]: stripHtml(item.description ?? ''),
        ...extraFieldsData,
        ...extraFieldsUserData
      };
    });
  };

  const exportToExcel = (data: unknown[]) => {
    const worksheet = XLSX.utils.json_to_sheet(data);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Ideas');

    const currentDate = format(new Date(), 'yyyy-MM-dd'); 
    const fileName = `ideas_export_${currentDate}.xlsx`;
  
    XLSX.writeFile(workbook, fileName);
  };

  const startExport = () => {
    setIsExporting(true);
    setPage(0);
    setAllData([]);
  };

  return { startExport, isFetching };
};

export default useExportData;
