import type { ContestProps } from '@/pages/contests/[id]/view'; 
import { useTranslations } from 'next-intl';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faChevronRight } from '@fortawesome/free-solid-svg-icons';
import { faCalendarDays, faCalendarXmark, faCalendarPlus } from '@fortawesome/free-regular-svg-icons';
import { useMemo } from 'react';

type DatesDifferenceInfo = {
  time: number;
  months: number;
  days: number;
  hours: number;
  minutes: number;
};

const getStringDatesDifference = (info: DatesDifferenceInfo) => {
  const t = useTranslations('Contest');
  return info.months === 0
    ? info.days === 0
      ? info.hours === 0
        ? info.minutes + t('contestStage.minutes')
        : info.hours + (info.hours > 1 ? t('contestStage.hours') : t('contestStage.hour'))
      : info.days + (info.days > 1 ? t('contestStage.days') : t('contestStage.day'))
    : info.months + (info.months > 1 ? t('contestStage.months') : t('contestStage.month'));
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

  const dateFutureContest = (
    <>
      <div>
        <FontAwesomeIcon icon={faCalendarPlus} className="pr-2" size="lg"></FontAwesomeIcon>
        {contest.startDate.toLocaleDateString('es-ES')}
      </div>
      <div className="justify-end py-2 text-xs text-primary">
        {getStringDatesDifference(futureDatesInfo)}
        {t('contestStage.subtitleNext')}
      </div>
    </>
  );

  const dateActiveContest = (
    <>
      <div>
        <FontAwesomeIcon icon={faCalendarDays} className="pr-2" size="lg"></FontAwesomeIcon>
        {datesInfo.days + 'd : ' + datesInfo.hours + 'h : ' + datesInfo.minutes + 'm'}
      </div>
      <div className="justify-end py-2 text-xs text-primary">
        {getStringDatesDifference(datesInfo)}
        {t('contestStage.subtitleActive')}
      </div>
    </>
  );

  const datePastContest = (
    <>
      <div>
        <FontAwesomeIcon icon={faCalendarXmark} className="pr-2" size="lg"></FontAwesomeIcon>
        {contest.endDate.toLocaleDateString('es-ES')}
      </div>
      <div className="justify-end py-2 text-xs text-primary">{t('contestStage.subtitleFinished')}</div>
    </>
  );

  return (
    <>
      <div className="flex w-full flex-col rounded border bg-white shadow-md">
        <h2 className="px-4 py-3">{t('contestStage.title')}</h2>
        <div className="mx-4 flex flex-col gap-2">
          {contest.startDate > now
            ? dateFutureContest
            : contest.startDate <= now && contest.endDate >= now
            ? dateActiveContest
            : datePastContest}
        </div>
        <div className="flex w-full flex-col border bg-gray-200 px-4 py-2 gap-2">
          <p className='text-xs text-primary'>
          {t('contestStage.start')} {!!contest.voteDate ? `${t('contestStage.voting')}` : ""} {!!contest.deliberationDate ? `${t('contestStage.deliberation')}` : ""} {t('contestStage.end')}
          </p>
          <div className="flex flex-row align-center items-center">
								<div className={`rounded-full m-1 ${now >=contest.startDate ? "bg-primary" : "bg-gray-500"} h-4 w-4`}></div>
								<div className={`self-center text-xs ${now >=contest.startDate ? "text-primary" : "text-gray-500"} m-1`}><FontAwesomeIcon icon={faChevronRight} size='xs' /></div>
                {contest.voteDate && <div className={`rounded-full m-1 ${now >= contest.voteDate ? "bg-primary" : "bg-gray-500"} h-4 w-4`}></div>}
								{contest.voteDate && <div className={`self-center text-xs  ${now >=contest.voteDate ? "text-primary" : "text-gray-500"} m-1`}><FontAwesomeIcon icon={faChevronRight} size='xs' /></div>}
                {contest.deliberationDate && <div className={`rounded-full m-1 ${now >= contest.deliberationDate ? "bg-primary" : "bg-gray-500"} h-4 w-4`}></div>}
								{contest.deliberationDate && <div className={`self-center text-xs  ${now >=contest.deliberationDate ? "text-primary" : "text-gray-500"} m-1`}><FontAwesomeIcon icon={faChevronRight} size='xs' /></div>}
                <div className={`rounded-full m-1 ${now >=contest.endDate ? "bg-primary" : "bg-gray-500"} h-4 w-4`}></div>
					</div>
          
        </div> 
        
      </div>
    </>
  );
};

export default ContestStage;
