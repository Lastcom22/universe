/* eslint-disable @typescript-eslint/no-unsafe-call */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable @typescript-eslint/restrict-template-expressions */
/* eslint-disable @typescript-eslint/no-explicit-any */

export function FormatRelativeDate(dateString: string, t: any) {

  if(!t) return

  const currentDate = new Date();
  const inputDate = new Date(dateString);
  const timeDifference = inputDate.getTime() - currentDate.getTime();

  const seconds = Math.floor(Math.abs(timeDifference) / 1000);
  const minutes = Math.floor(seconds / 60);
  const hours = Math.floor(minutes / 60);
  const days = Math.floor(hours / 24);
  const months = Math.floor(days / 30);
  const years = Math.floor(months / 12);

  if(isNaN(timeDifference)) return 'no data'

  if (timeDifference < 0) {
    if (years > 0) {
      return `${t('FormatRelativeDate.tiemeFormat', { time: years, range: t(years > 1 ? 'FormatRelativeDate.years' : 'FormatRelativeDate.year') })}`;
    } else if (months > 0) {
      return `${t('FormatRelativeDate.tiemeFormat', { time: months, range: t(months > 1 ? 'FormatRelativeDate.months' : 'FormatRelativeDate.month') })}`;
    } else if (days > 0) {
      return `${t('FormatRelativeDate.tiemeFormat', { time: days, range: t(days > 1 ? 'FormatRelativeDate.days' : 'FormatRelativeDate.day') })}`;
    } else if (hours > 0) {
      return `${t('FormatRelativeDate.tiemeFormat', { time: hours, range: t(hours > 1 ? 'FormatRelativeDate.hours' : 'FormatRelativeDate.hour')})}`;
    } else if (minutes > 0) {
      return `${t('FormatRelativeDate.tiemeFormat', { time: minutes, range: t(minutes > 1 ? 'FormatRelativeDate.minutes' : 'FormatRelativeDate.minute') })}`;
    } else {
      return `${t('FormatRelativeDate.tiemeFormat', { time: seconds, range: t(seconds > 1 ? 'FormatRelativeDate.seconds' : 'FormatRelativeDate.second') })}`;
    }
  } else {
    if (years > 0) {
      return `${t('FormatRelativeDate.timeFuture', { time: years, range: t(years > 1 ? 'FormatRelativeDate.years' : 'FormatRelativeDate.year') })}`;
    } else if (months > 0) {
      return `${t('FormatRelativeDate.timeFuture', { time: months, range: t(months > 1 ? 'FormatRelativeDate.months' : 'FormatRelativeDate.month') })}`;
    } else if (days > 0) {
      return `${t('FormatRelativeDate.timeFuture', { time: days, range: t(days > 1 ? 'FormatRelativeDate.days' : 'FormatRelativeDate.day') })}`;
    } else if (hours > 0) {
      return `${t('FormatRelativeDate.timeFuture', { time: hours, range: t(hours > 1 ? 'FormatRelativeDate.hours' : 'FormatRelativeDate.hour')})}`;
    } else if (minutes > 0) {
      return `${t('FormatRelativeDate.timeFuture', { time: minutes, range: t(minutes > 1 ? 'FormatRelativeDate.minutes' : 'FormatRelativeDate.minute') })}`;
    } else {
      return `${t('FormatRelativeDate.timeFuture', { time: seconds, range: t(seconds > 1 ? 'FormatRelativeDate.seconds' : 'FormatRelativeDate.second') })}`;
    }
  }
}
