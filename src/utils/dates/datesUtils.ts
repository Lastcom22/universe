

export function getMonthsDiff(date: Date) {
    const dateTodady = new Date();
    const monthDiff = dateTodady.getMonth() - date.getMonth();
    return monthDiff;
  }
  