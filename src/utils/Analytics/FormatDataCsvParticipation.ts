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
  endOfYear
} from 'date-fns';

type DateRangeType = 'day' | 'week' | 'month' | 'year';
export type UserCSV = {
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
  usersActive: UserCSV[];
  userRegister: UserCSV[];
  userConfirmad: UserCSV[];
  userWithIdeas: UserCSV[];
  userWithVotedAndComm: UserCSV[];
  userReadOnly: UserCSV[];
  startDate: Date;
  endDate: Date;
}

const getRelevantDate = (user: UserCSV, dateField: DateField): Date => {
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

export const FormatDataCSVParticipation = ({
  endDate,
  startDate,
  userConfirmad,
  userReadOnly,
  userRegister,
  userWithIdeas,
  userWithVotedAndComm,
  usersActive
}: ParticipationAndTalentPropsCSV) => {
  // Crear un array de fechas dentro del rango seleccionado
  const dateRange: Date[] = [];
  let currentDate = startDate;

  let dateRangeType: DateRangeType = 'day';
  const monthsDifference = differenceInMonths(endDate, startDate);

  if (monthsDifference >= 2 && monthsDifference < 12) {
    dateRangeType = 'week';
  } else if (monthsDifference >= 12 && monthsDifference <= 48) {
    dateRangeType = 'month';
  } else if (monthsDifference > 48) {
    dateRangeType = 'year';
  }

  const usersOnDate = (user: UserCSV[], date: Date, dateField: DateField = DateField.CREATED_AT) => {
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
    ['Usuarios Activos'],
    ['Total de Registros'],
    ['Usuarios Confirmados'],
    ['Usuarios con Ideas'],
    ['Usuarios solo con Votos o Comentarios'],
    ['Solo Lectores']
  ];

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

  return csvData;
};
