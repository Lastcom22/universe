import { type User } from '@prisma/client';
import { isWithinInterval, startOfDay, endOfDay } from 'date-fns';
export const generateCSV = (users: User[], startDate: Date, endDate: Date) => {
  // Crear un array de fechas dentro del rango seleccionado
  const dateRange = [];
  let currentDate = startDate;

  while (currentDate <= endDate) {
    dateRange.push(currentDate);
    currentDate = new Date(currentDate.getTime() + 86400000);
  }

  // Crear la matriz para el informe CSV
  const csvData = dateRange.map(date => {
    const usersOnDate = users.filter(user => {
      return isWithinInterval(user.createdAt, { start: startOfDay(date), end: endOfDay(date) });
    });

    const usersCount = usersOnDate.length;

    return {
      fecha: date.toISOString().slice(0, 10),
      total: usersCount,
    };
  });


  console.log(csvData)


 
};
