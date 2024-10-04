import { useTranslations } from 'next-intl';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { type IconProp } from '@fortawesome/fontawesome-svg-core';
import { faLock, faComments } from '@fortawesome/free-solid-svg-icons';
import { ContestVisibility } from '@prisma/client';
import Link from 'next/link';
import { type ContestProps } from '@/components/contest/DetailContest';
import { type WithLanguageProps } from '@/hof/withLanguage';
import { useMemo } from 'react';

export const ContestVisibilityStatus = ({ contest, getLanguageId }: { contest: ContestProps } & WithLanguageProps) => {
  const t = useTranslations('Contest');
  const language = getLanguageId();

  const roomInfo = useMemo(() => {
    return contest?.room?.roomInfo.find((x) => x.languageId === language) ?? contest?.room?.roomInfo[0];
  }, [language, contest]);

  return (
    <>
      <div className="flex w-full flex-col rounded bg-white  shadow-md ">
        <div className="gap-3 py-4 ">
          <div className="mx-4 ">
            <h4 className="pb-2">{t('visibilityStatus.title')}</h4>
            <div className="flex flex-col gap-2 max-sm:max-w-fit">
              {contest.visibility === ContestVisibility.PRIVATE && (
                <div className="label-text-xs flex w-fit items-center justify-start gap-1 rounded bg-primary px-1  py-0.5 text-white max-sm:w-auto">
                  <FontAwesomeIcon icon={faLock as IconProp} size="xs" />
                  {t('visibilityStatus.button')}
                </div>
              )}

              {contest.room && (
                <Link href={`/rooms/${contest.room.id}/view`} target="_blank">
                  <div className="flex w-fit items-center justify-start gap-1 rounded bg-primary px-2 py-1 text-xs text-white duration-300 hover:bg-secondary">
                    <FontAwesomeIcon icon={faComments as IconProp} size="xs" />
                    {roomInfo?.name}
                  </div>
                </Link>
              )}
            </div>
          </div>
        </div>
        {contest.roomId && (
          <div className="flex h-auto w-full  flex-col bg-gray-200 px-4 py-3 text-xs text-secondary">
            <Link href={`/rooms`}>{t('visibilityStatus.rooms')}</Link>
          </div>
        )}
      </div>
    </>
  );
};

export default ContestVisibilityStatus;
