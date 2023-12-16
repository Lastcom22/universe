import { type Idea } from '@prisma/client';

interface GroupedComments {
  [key: string]: Idea[];
}

export const groupCommentsByInterval = (objetc: Idea[], DateStart: Date, DateEnd: Date) => {
  const groupedComments: GroupedComments = {};

  const dataFormat: Idea[] = [];

  const startDate = new Date(DateStart); // Fecha de inicio
  const endDate = new Date(DateEnd); // Fecha de fin
  const currentDate = new Date(startDate);

  const timeDiff = DateEnd.getTime() - DateStart.getTime();

  let interval: string;
  if (timeDiff < 33 * 24 * 60 * 60 * 1000) {
    interval = 'day';
  } else if (timeDiff < 365 * 24 * 60 * 60 * 1000) {
    interval = 'week';
  } else {
    interval = 'month';
  }

  let key: string | undefined; // Especificamos que key puede ser una cadena o undefined

  // ...

  while (currentDate <= endDate) {
    if (interval === 'day') {
      const isoString = currentDate.toISOString();
      if (isoString) {
        key = isoString.split('T')[0];
      }
    } else if (interval === 'week') {
      const weekStart = new Date(currentDate);
      weekStart.setDate(currentDate.getDate() - currentDate.getDay()); // Inicio de la semana
      const isoString = weekStart.toISOString();
      if (isoString) {
        key = isoString.split('T')[0];
      }
    } else {
      const isoString = currentDate.toISOString();
      if (isoString) {
        key = isoString.split('-').slice(0, 2).join('-');
      }
    }

    if (key !== undefined) {
      if (!groupedComments[key]) {
        groupedComments[key] = [];
      }
    }

    currentDate.setDate(currentDate.getDate() + 1); // Avanzar al siguiente día
  }
  objetc.forEach((ObjectItm) => {
    const create = new Date(ObjectItm.createdAt);

    let key: string | undefined;
    if (interval === 'day') {
      key = create.toISOString().split('T')[0];
    } else if (interval === 'week') {
      const weekStart = new Date(create);
      weekStart.setDate(create.getDate() - create.getDay());
      key = weekStart.toISOString().split('T')[0];
    } else {
      key = create.toISOString().split('-').slice(0, 2).join('-');
    }

    if (key !== undefined) {
      groupedComments[key]?.push(ObjectItm);
      if (create >= startDate && create <= endDate) {
          dataFormat.push(ObjectItm);
      }
    }
  });

  return {groupedComments,dataFormat};
};
