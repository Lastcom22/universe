import { env } from '@/env.mjs';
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
import Button from '@mui/material/Button';
import CloudDownloadIcon from '@mui/icons-material/CloudDownload';
import * as XLSX from 'xlsx';
import { useTranslations } from 'next-intl';

type DateRangeType = 'day' | 'week' | 'month' | 'year';
type User = {
  id: string;
  createdAt: Date;
  updatedAt: Date;
  emailVerified?: Date | null; 
  ideas?: {
    id: string;
    createdAt: Date;
  }[];
};

enum DateField {
  CREATED_AT = 'createdAt',
  UPDATED_AT = 'updatedAt',
  IDEA_CREATED_AT = 'ideaCreatedAt',
  USER_CONFIRMED = 'userConfirmed'
}

interface ParticipationAndTalentPropsCSV {
  usersActive: User[];
  userRegister: User[];
  userConfirmad: User[];
  userWithIdeas: User[];
  userWithVotedAndComm: User[];
  userReadOnly: User[];
  startDate: Date;
  endDate: Date;
}

const ParticipationAndTalentCSV: React.FC<ParticipationAndTalentPropsCSV> = ({
  endDate,
  startDate,
  userConfirmad,
  userReadOnly,
  userRegister,
  userWithIdeas,
  userWithVotedAndComm,
  usersActive
}) => {
  const getRelevantDate = (user: User, dateField: DateField): Date => {
    switch (dateField) {
      case DateField.UPDATED_AT:
        return user.updatedAt;
      case DateField.IDEA_CREATED_AT:
        return user.ideas?.[0]?.createdAt || user.createdAt;
      case DateField.USER_CONFIRMED:
        return user.emailVerified || user.createdAt;
      default:
        return user.createdAt;
    }
  };

  const t = useTranslations('Analytics.ParticipationAndTalentConten.csv');

  let dateRangeType: DateRangeType = 'day';
  const monthsDifference = differenceInMonths(endDate, startDate);

  if (monthsDifference >= 2 && monthsDifference < 12) {
    dateRangeType = 'week';
  } else if (monthsDifference >= 12 && monthsDifference <= 48) {
    dateRangeType = 'month';
  } else if (monthsDifference > 48) {
    dateRangeType = 'year';
  }

  const usersOnDate = (user: User[], date: Date, dateField: DateField = DateField.CREATED_AT) => {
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

    const usersOnDate = user.filter((user) => {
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
    [t('usersActive')],
    [t('totalRecords')],
    [t('confirmedUsers')],
    [t('usersWithIdeas')],
    [t('usersWithOnlyVotesOrComments')],
    [t('readersOnly')]
  ];

  const downloadCSV = () => {
    dateRange.forEach((date) => {
      const activeUser = usersOnDate(usersActive, date, DateField.UPDATED_AT);
      const registerUser = usersOnDate(userRegister, date, DateField.CREATED_AT);
      const confirmedUser = usersOnDate(userConfirmad, date, DateField.USER_CONFIRMED);
      const userWithIdea = usersOnDate(userWithIdeas, date, DateField.IDEA_CREATED_AT);
      const userWithCommAndVoted = usersOnDate(userWithVotedAndComm, date, DateField.UPDATED_AT);
      const usersReadOnly = usersOnDate(userReadOnly, date, DateField.UPDATED_AT);

      csvData[1]?.push(activeUser);
      csvData[2]?.push(registerUser);
      csvData[3]?.push(confirmedUser);
      csvData[4]?.push(userWithIdea);
      csvData[5]?.push(userWithCommAndVoted);
      csvData[6]?.push(usersReadOnly);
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
