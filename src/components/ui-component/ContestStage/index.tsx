import type { ContestProps } from '../SideBarContestDetail';
import { useTranslations } from 'next-intl';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faCalendarDays, faCalendarXmark, faCalendarPlus } from '@fortawesome/free-regular-svg-icons';

const ContestStage = ({ contest }: { contest: ContestProps }) => {
  const t = useTranslations('Contest');
  const now = new Date();
  const remainingTime = contest.endDate.getTime() - now.getTime();
  const remainingDays = remainingTime / 1000 / 60 / 60 / 24;
  const remainingDaysTruncated = Math.trunc(remainingDays);
  const remainingHours = (remainingDays % 1) * 24;
  const remainingHoursTruncated = Math.trunc(remainingHours);
  const remainingMinutes = (remainingHours % 1) * 60;
  const remainingMinutesTruncated = Math.trunc(remainingMinutes)
  const remainingMonths = now.getDate() < contest.endDate.getDate() ? contest.endDate.getMonth() - now.getMonth() : 0;

  const dateFutureContest = (
    <>
      <div>
        <FontAwesomeIcon icon={faCalendarPlus} className="pr-2" size="lg"></FontAwesomeIcon>
        {contest.startDate.toLocaleDateString('es-ES')}
      </div>
      <div className="justify-end py-2 text-xs text-primary">{t('contestStage.subtitleNext')}</div>
    </>
  );

  const dateActiveContest = (
    <>
      <div>
        <FontAwesomeIcon icon={faCalendarDays} className="pr-2" size="lg"></FontAwesomeIcon>
        {remainingDaysTruncated + 'd : ' + remainingHoursTruncated + 'h : ' + remainingMinutesTruncated + 'm'}
      </div>
      <div className="justify-end py-2 text-xs text-primary">
        {remainingMonths === 0
          ? remainingDaysTruncated === 0
            ? remainingHoursTruncated === 0
              ? remainingMinutesTruncated + t('contestStage.minutes_to_finish')
              : remainingHoursTruncated + (remainingHoursTruncated > 1 ? t('contestStage.about_hours_to_finish') : t('contestStage.about_hour_to_finish'))
            : remainingDaysTruncated + (remainingDaysTruncated > 1 ? t('contestStage.days') : t('contestStage.day'))
          : remainingMonths + (remainingMonths > 1 ? t('contestStage.months') : t('contestStage.month'))}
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
        <h2 className="px-5 py-3">{t('contestStage.title')}</h2>
        <div className="mx-5 flex flex-col gap-2">
          {contest.startDate > now
            ? dateFutureContest
            : contest.startDate <= now && contest.endDate >= now
            ? dateActiveContest
            : datePastContest}
        </div>
        <div className="flex w-full flex-row border bg-gray-200">a</div>
      </div>
    </>
  );
};

export default ContestStage;
