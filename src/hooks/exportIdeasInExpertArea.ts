/* eslint-disable @typescript-eslint/no-non-null-assertion */
/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable react-hooks/exhaustive-deps */
import { useState, useEffect } from 'react';
import * as XLSX from 'xlsx';
import { api } from '@/utils/api';
import useAverageIdeaRevisions from './useAverageIdeaRevisions';
import DateTimeFormat from '@/utils/dates/DateTimeFormat';
import { stripHtml } from '@/pages/admin/ideas';
import type {
  Category,
  Comment,
  Contest,
  ContestToLanguage,
  ExpertAnswer,
  Idea,
  IdeaToContest,
  Language,
  LifeCycle,
  Room,
  RoomToLanguage,
  Tags,
  User,
  UserExtraField,
  ValueExtraField
} from '@prisma/client';
import type { Formats, TranslationValues } from 'next-intl';
import type { FullField } from '@/components/ui-component/Admin/ExpertArea/RevisionModal';
import NameUser from '@/utils/formatUserName/nameFormat';

type IdeaExpertArea = Idea & {
  _count: {
    lifeCycleHistoric: number;
    comments: number;
  };
  createdBy: User & {
    valueExtraFields?: ValueExtraField[];
  };
  tag: Tags | null;
  Room?: (Room & { roomInfo: (RoomToLanguage & { language: Language })[] }) | null;
  status: LifeCycle;
  ideaToContest?: (IdeaToContest & { contest: Contest & { contestInfo: (ContestToLanguage & { language: Language })[] } })[];
  category: Category;
  revisions: (ExpertAnswer & {
    expertField: FullField;
    user: User;
    comment: Comment;
  })[];
};

export type utilsPropsExelIdeasInExpertArea = {
  t: (key: string, values?: TranslationValues | undefined, formats?: Partial<Formats> | undefined) => string;
  userExtraFields: UserExtraField[];
  langUser: (string | undefined)[];
};

const useExportIdeasInExpertArea = (pageSize: number, utils: utilsPropsExelIdeasInExpertArea) => {
  const [page, setPage] = useState(0);
  const [allData, setAllData] = useState<IdeaExpertArea[]>([]);
  const [isExporting, setIsExporting] = useState(false);
  const calcAverage = useAverageIdeaRevisions();

  const { userExtraFields, langUser, t } = utils;

  const averageViability = (idea: IdeaExpertArea) => {
    const { viabilityAverage } = calcAverage(idea);
    return !isNaN(viabilityAverage ?? NaN) ? viabilityAverage : 0;
  };

  const averageTech = (idea: IdeaExpertArea) => {
    const { techAverage } = calcAverage(idea);
    return !isNaN(techAverage ?? NaN) ? techAverage : 0;
  };

  const transformDataForExport = (idea: IdeaExpertArea) => {
    const { revisions } = calcAverage(idea);
    const revisionsByUserAndForm = Object.keys(revisions).reduce(
      (acc, user) => {
        return {
          ...acc,
          [user]: {
            viability: revisions[user]!.filter((answer) => answer.type === 'VIABILITY'),
            tech: revisions[user]!.filter((answer) => answer.type === 'TECH')
          }
        };
      },
      {} as {
        [key: string]: {
          viability: (ExpertAnswer & {
            expertField: FullField;
            user: User;
            comment?: Comment | null;
          })[];
          tech: (ExpertAnswer & {
            expertField: FullField;
            user: User;
            comment?: Comment | null;
          })[];
        };
      }
    );

    // Transforma los datos en el formato deseado para el Excel
    const dataForExport = Object.keys(revisionsByUserAndForm).map((user) => {
      const forms = revisionsByUserAndForm[user]!;
      const userInfo = forms.tech[0]?.user || forms.viability[0]?.user;
      const createdAt = forms.tech[0]?.createdAt || forms.viability[0]?.createdAt;

      const techEvaluations = forms.tech
        .map((answer) => ({
          [`Pregunta ${answer.expertField.questions.name}`]: answer.expertField.name
        }))
        .reduce((acc, cur) => ({ ...acc, ...cur }), {});

      const viabilityEvaluations = forms.viability
        .map((answer) => ({
          [`Pregunta ${answer.expertField.questions.name}`]: answer.expertField.name
        }))
        .reduce((acc, cur) => ({ ...acc, ...cur }), {});

      const formattedViability = Object.entries(viabilityEvaluations).length
        ? `[Usuario: ${NameUser(userInfo)}, Fecha: ${DateTimeFormat(
            new Date(createdAt as unknown as number),
            langUser[1]
          )}, ${Object.entries(viabilityEvaluations)
            .map(([key, value]) => `${key}: ${value}`)
            .join(', ')}]`
        : '';
      const formattedTechnical = Object.entries(techEvaluations).length
        ? `[Usuario: ${NameUser(userInfo)}, Fecha: ${DateTimeFormat(
            new Date(createdAt as unknown as number),
            langUser[1]
          )}, ${Object.entries(techEvaluations)
            .map(([key, value]) => `${key}: ${value}`)
            .join(', ')}]`
        : '';

      return {
        Viability: formattedViability,
        Technical: formattedTechnical
      };
    });

    return dataForExport;
  };

  const { data, isFetching } = api.ideas.getAllInExpertAreaPaginated.useQuery({ page, pageSize }, { enabled: isExporting });

  useEffect(() => {
    if (isExporting && data) {
      setAllData((prevData) => [...prevData, ...(data.ideas as IdeaExpertArea[])]);
      if (page < data.totalPages - 1) {
        setPage((prevPage) => prevPage + 1);
      } else {
        const finalData = allData.concat(data.ideas as IdeaExpertArea[]);
        exportToExcel(transformData(finalData));
        setIsExporting(false);
      }
    }
  }, [data, isExporting]);

  const transformData = (data: IdeaExpertArea[]) => {
    return data.map((item) => {
      const extraFieldsData = userExtraFields.reduce((acc, field) => {
        const ideaExtrafield = item.createdBy.valueExtraFields?.find((f) => f.userExtraFieldId === field.id);
        acc[field.title] = stripHtml(ideaExtrafield?.value ?? '');
        return acc;
      }, {} as Record<string, string>);

      return {
        id: item.id,
        [t('grid.title')]: item.title || '',
        [t('grid.body')]: stripHtml(item.description ?? ''),
        [t('grid.status')]: item.state || '',
        [t('grid.NameUser')]: NameUser(item.createdBy),
        [t('grid.category')]: item.category?.name || '',
        [t('grid.status')]: item.status.name,
        TotalViability: averageViability(item),
        TotalTech: averageTech(item),
        'Total Votos': item.totalVotes,
        'Total Comentarios': item.totalComments,
        [t('grid.views')]: item.totalViews,
        [t('grid.contributions')]: item._count.comments,
        [t('grid.commentsExpert')]: item._count.lifeCycleHistoric,
        [t('grid.tag')]: item.tag?.name || '',
        [t('grid.btnFilter')]: item.reportDuplicate,
        [t('grid.Room')]: item.Room?.roomInfo.find((r) => r.languageId === langUser[0])?.name ?? item.Room?.roomInfo[0]?.name ?? '',
        [t('grid.contest')]:
          item.ideaToContest?.[0]?.contest.contestInfo.find((c) => c.languageId === langUser[0])?.title ??
          item.ideaToContest?.[0]?.contest.contestInfo[0]?.title ??
          '',
        [t('grid.evaluated')]: item.revisions.length > 0 ? true : false,
        [t('grid.updatedAt')]: DateTimeFormat(new Date(item.updatedAt as unknown as number), langUser[1]),
        [t('grid.createdAt')]: DateTimeFormat(new Date(item.createdAt as unknown as number), langUser[1]),

        Viability: transformDataForExport(item)
          .map((data) => data.Viability)
          .join(' | '),
        Technical: transformDataForExport(item)
          .map((data) => data.Technical)
          .join(' | '),
        ...extraFieldsData
      };
    });
  };

  const exportToExcel = (data: unknown[]) => {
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

export default useExportIdeasInExpertArea;
