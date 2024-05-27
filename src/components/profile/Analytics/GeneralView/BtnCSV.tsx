import { env } from '@/env.mjs';
import { Button } from '@mui/material';
import {
  isWithinInterval,
  differenceInMonths,
  startOfDay,
  endOfDay,
  startOfWeek,
  endOfWeek,
  startOfMonth,
  endOfMonth,
  startOfYear,
  endOfYear,
  format
} from 'date-fns';
import { useTranslations } from 'next-intl';
import * as XLSX from 'xlsx';
import CloudDownloadIcon from '@mui/icons-material/CloudDownload';

type DateRangeType = 'day' | 'week' | 'month' | 'year';

type Idea = {
  id: string;
  createdAt: Date;
  updatedAt: Date;
}

enum DateField {
  CREATED_AT = 'createdAt',
  UPDATED_AT = 'updatedAt',
  IDEA_CREATED_AT = 'ideaCreatedAt',
  USER_CONFIRMED = 'userConfirmed'
}

type User = {
  id: string;
  ideas?: {
    id: string;
    createdAt: Date;
  }[];
  createdAt: Date;
  updatedAt: Date;
 }

interface GeneralViewCSVProps {
  publishedIdeas: Idea[];
  usersActive: User[];
  ideasEvolved: Idea[];
  ideasInFinalStage: Idea[];
  userWithIdeas: User[];
  ideasInContest: Idea[];
  startDate: Date;
  endDate: Date;
}

const GeneralViewCSV: React.FC<GeneralViewCSVProps> = ({
  publishedIdeas,
  usersActive,
  ideasEvolved,
  ideasInFinalStage,
  userWithIdeas,
  ideasInContest,
  startDate,
  endDate
}) => {

  const getRelevantDate = (user: User, dateField: DateField): Date => {
    switch (dateField) {
      case DateField.UPDATED_AT:
        return user.updatedAt;
      case DateField.IDEA_CREATED_AT:
        return user.ideas?.[0]?.createdAt || user.createdAt;
      default:
        return user.createdAt;
    }
  };


  let dateRangeType: DateRangeType = 'day';
  const t = useTranslations('Analytics.generalView.csv');
  const monthsDifference = differenceInMonths(endDate, startDate);

  if (monthsDifference >= 2 && monthsDifference < 12) {
    dateRangeType = 'week';
  } else if (monthsDifference >= 12 && monthsDifference <= 48) {
    dateRangeType = 'month';
  } else if (monthsDifference > 48) {
    dateRangeType = 'year';
  }

  const ItemOnDate = (item: User[] | Idea[], date: Date, dateField: DateField = DateField.CREATED_AT) => {
    const startDateOfWeek = startOfWeek(date);
    const endDateOfWeek = endOfWeek(date);
    const startDateOfMonth = startOfMonth(date);
    const endDateOfMonth = endOfMonth(date);
    const startDateOfYear = startOfYear(date);
    const endDateOfYear = endOfYear(date);

    const getInterval = () => {
      switch (dateRangeType) {
        case 'week':
          return { start: startDateOfWeek, end: endDateOfWeek };
        case 'month':
          return { start: startDateOfMonth, end: endDateOfMonth };
        case 'year':
          return { start: startDateOfYear, end: endDateOfYear };
        default:
          return { start: startOfDay(date), end: endOfDay(date) };
      }
    };

    const interval = getInterval();

    const usersOnDate = item.filter((user) => {
      const relevantDate = getRelevantDate(user, dateField);
      return isWithinInterval(relevantDate, interval);
    });

    return usersOnDate.length.toString();
  };

  // Función para obtener el siguiente intervalo basado en el tipo de rango de fechas
  const getNextInterval = (currentDate: Date): Date => {
    switch (dateRangeType) {
      case 'week':
        return new Date(currentDate.getFullYear(), currentDate.getMonth(), currentDate.getDate() + 7);
      case 'month':
        return new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, currentDate.getDate());
      case 'year':
        return new Date(currentDate.getFullYear() + 1, currentDate.getMonth(), currentDate.getDate());
      default:
        return new Date(currentDate.getFullYear(), currentDate.getMonth(), currentDate.getDate() + 1);
    }
  };

  // Crear un array de fechas dentro del rango seleccionado
  const dateRange: Date[] = [];
  let currentDate = startDate;

  while (currentDate <= endDate) {
    dateRange.push(currentDate);
    currentDate = getNextInterval(currentDate);
  }

  // Crear la matriz para el informe CSV
  const csvData = [
    [
      '',
      ...dateRange.map((date) => {
        switch (dateRangeType) {
          case 'week':
            return `Semana ${startOfWeek(date).toLocaleDateString()}`;
          case 'month':
            return startOfMonth(date).toLocaleDateString('default', {
              month: 'long',
              year: 'numeric',
              timeZone: env.NEXT_PUBLIC_CONFIG_ZONETIME
            });
          case 'year':
            return startOfYear(date).toLocaleDateString('default', { year: 'numeric', timeZone: env.NEXT_PUBLIC_CONFIG_ZONETIME });
          default:
            return date.toLocaleDateString();
        }
      })
    ],
    [t('publishedIdeas')],
    [t('usersActive')],
    [t('ideasEvolved')],
    [t('ideasInFinalStage')],
    [t('userWithIdeas')],
    [t('ideasInContest')]
  ];

  const downloadCsv = () => {
    dateRange.forEach((date) => {
      const ideaPublished = ItemOnDate(publishedIdeas, date);
      const activeUsers = ItemOnDate(usersActive, date, DateField.UPDATED_AT);
      const evolvedIdeas = ItemOnDate(ideasEvolved, date);
      const finalStageIdeas = ItemOnDate(ideasInFinalStage, date);
      const userWithIdea = ItemOnDate(userWithIdeas, date, DateField.IDEA_CREATED_AT);
      const ideaInContest = ItemOnDate(ideasInContest, date);

      csvData[1]?.push(ideaPublished);
      csvData[2]?.push(activeUsers);
      csvData[3]?.push(evolvedIdeas);
      csvData[4]?.push(finalStageIdeas);
      csvData[5]?.push(userWithIdea);
      csvData[6]?.push(ideaInContest);
    });

    csvData[0]?.push('Total');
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
