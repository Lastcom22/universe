import { type ContestProps } from '@/components/contest/DetailContest';
import { useTranslations } from 'next-intl';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { type IconProp } from '@fortawesome/fontawesome-svg-core';
import { faChevronRight } from '@fortawesome/free-solid-svg-icons';
import { faCalendarDays, faCalendarXmark, faCalendarPlus } from '@fortawesome/free-regular-svg-icons';
import { useMemo } from 'react';
import { LinearProgress } from '@mui/material';

type DatesDifferenceInfo = {
  time: number;
  months: number;
  days: number;
  hours: number;
  minutes: number;
};

const GetStringDatesDifference = (info: DatesDifferenceInfo) => {
  const t = useTranslations('Contest');
  return info.months === 0
    ? info.days === 0
      ? info.hours === 0
        ? info.minutes.toString() + t('contestStage.minutes')
        : info.hours.toString() + (info.hours > 1 ? t('contestStage.hours') : t('contestStage.hour'))
      : info.days.toString() + (info.days > 1 ? t('contestStage.days') : t('contestStage.day'))
    : info.months.toString() + (info.months > 1 ? t('contestStage.months') : t('contestStage.month'));
};

const getDatesDifferenceInfo = (date1: Date, date2: Date) => {
  const remainingTime = date2.getTime() - date1.getTime();
  const remainingDays = remainingTime / 1000 / 60 / 60 / 24;
  const remainingDaysTruncated = Math.trunc(remainingDays);
  const remainingHours = (remainingDays % 1) * 24;
  const remainingHoursTruncated = Math.trunc(remainingHours);
  const remainingMinutes = (remainingHours % 1) * 60;
  const remainingMinutesTruncated = Math.trunc(remainingMinutes);
  const remainingMonths =
    date1.getMonth() + 1 < date2.getMonth() || (date1.getMonth() + 1 === date2.getMonth() && date1.getDate() < date2.getDate())
      ? date2.getMonth() - date1.getMonth()
      : 0;

  return {
    time: remainingTime,
    months: remainingMonths,
    days: remainingDaysTruncated,
    hours: remainingHoursTruncated,
    minutes: remainingMinutesTruncated
  };
};

const ContestStage = ({ contest }: { contest: ContestProps }) => {
  const t = useTranslations('Contest');

  const now = useMemo(() => new Date(), []);

  const datesInfo = useMemo(() => {
    return getDatesDifferenceInfo(now, contest.endDate);
  }, [contest, now]);

  const futureDatesInfo = useMemo(() => {
    return getDatesDifferenceInfo(now, contest.startDate);
  }, [contest, now]);

  const percent =
    now.getTime() < contest.endDate.getTime()
      ? ((now.getTime() - contest.startDate.getTime()) / (contest.endDate.getTime() - contest.startDate.getTime())) * 100
      : 100;

  const dateFutureContest = (
    <>
      <div>
        <FontAwesomeIcon icon={faCalendarPlus as IconProp} className="pr-2" size="lg"></FontAwesomeIcon>
        {contest.startDate.toLocaleDateString('es-ES')}
      </div>
      <div className="justify-end py-2 label-text-xs text-primary">
        {GetStringDatesDifference(futureDatesInfo)}
        {t('contestStage.subtitleNext')}
      </div>
    </>
  );

  const dateActiveContest = (
    <>
      <div>
        <FontAwesomeIcon icon={faCalendarDays as IconProp} className="pr-2" size="lg"></FontAwesomeIcon>
        {datesInfo.days.toString() + 'd : ' + datesInfo.hours.toString() + 'h : ' + datesInfo.minutes.toString() + 'm'}
      </div>
      <div className="justify-end py-3 label-text-xs text-primary">
        {GetStringDatesDifference(datesInfo)}
        {t('contestStage.subtitleActive')}
      </div>
    </>
  );

  const datePastContest = (
    <>
      <div>
        <FontAwesomeIcon icon={faCalendarXmark as IconProp} className="pr-2" size="lg"></FontAwesomeIcon>
        {contest.endDate.toLocaleDateString('es-ES')}
      </div>
      <div className="justify-end py-2 text-xs text-primary">{t('contestStage.subtitleFinished')}</div>
    </>
  );

  return (
    <>
      <div className="flex w-full flex-col rounded border bg-white shadow-md">
        <h4 className="px-4 py-3">{t('contestStage.title')}</h4>
        <div className="flex flex-col gap-4">
          <div className="mx-4 text-primary">
            <p>
              {contest.startDate > now
                ? t('contestStage.barTitle.planned')
                : contest.voteDate &&
                  contest.voteDate < now &&
                  ((contest.deliberationDate && contest.deliberationDate > now) || contest.endDate > now)
                  ? t('contestStage.barTitle.vote')
                  : contest.deliberationDate && contest.deliberationDate < now && contest.endDate > now
                    ? t('contestStage.barTitle.deliberating')
                    : contest.endDate < now
                      ? t('contestStage.barTitle.finished')
                      : t('contestStage.barTitle.active')}
            </p>
            <LinearProgress color="inherit" variant="determinate" value={percent} style={{ height: 20 }} sx={{ borderRadius: 1 }} />
          </div>
          <div className="mx-4 flex flex-col gap-2">
            {contest.startDate > now
              ? dateFutureContest
              : contest.startDate <= now && contest.endDate >= now
                ? dateActiveContest
                : datePastContest}
          </div>
        </div>
        <div className="flex w-full flex-col gap-2 border bg-neutral-100 px-4 py-2">
          <p className="text-xs text-primary">
            {t('contestStage.start')} {!!contest.voteDate ? `${t('contestStage.voting')}` : ''}{' '}
            {!!contest.deliberationDate ? `${t('contestStage.deliberation')}` : ''} {t('contestStage.end')}
          </p>
          <div className="align-center flex flex-row items-center">
            <div className={`m-1 rounded-full ${now >= contest.startDate ? 'bg-primary' : 'bg-gray-500'} h-4 w-4`}></div>
            <div className={`self-center text-xs ${now >= contest.startDate ? 'text-primary' : 'text-gray-500'} m-1`}>
              <FontAwesomeIcon icon={faChevronRight as IconProp} size="xs" />
            </div>
            {contest.voteDate && (
              <div className={`m-1 rounded-full ${now >= contest.voteDate ? 'bg-primary' : 'bg-gray-500'} h-4 w-4`}></div>
            )}
            {contest.voteDate && (
              <div className={`self-center text-xs  ${now >= contest.voteDate ? 'text-primary' : 'text-gray-500'} m-1`}>
                <FontAwesomeIcon icon={faChevronRight as IconProp} size="xs" />
              </div>
            )}
            {contest.deliberationDate && (
              <div className={`m-1 rounded-full ${now >= contest.deliberationDate ? 'bg-primary' : 'bg-gray-500'} h-4 w-4`}></div>
            )}
            {contest.deliberationDate && (
              <div className={`self-center text-xs  ${now >= contest.deliberationDate ? 'text-primary' : 'text-gray-500'} m-1`}>
                <FontAwesomeIcon icon={faChevronRight as IconProp} size="xs" />
              </div>
            )}
            <div className={`m-1 rounded-full ${now >= contest.endDate ? 'bg-primary' : 'bg-gray-500'} h-4 w-4`}></div>
          </div>
        </div>
      </div>
    </>
  );
};

export default ContestStage;
