import Button from '../Button';
import { useTranslations } from 'next-intl';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faLock, faComments } from '@fortawesome/free-solid-svg-icons';
import { type Contest, type Idea, ContestVisibility, type Room } from '@prisma/client';
import { IdeaView } from '../Idea';
import Link from 'next/link';
import { ContestProps } from '@/pages/contests/[id]/view';

export const ContestVisibilityStatus = ({ contest }: { contest: ContestProps }) => {
  const t = useTranslations('Contest');
  return (
    <>
      <div className="flex w-full flex-col rounded bg-white  shadow-md">
        <div className="gap-3 py-4">
          <div className="mx-4">
            <h2 className="pb-2">{t('visibilityStatus.title')}</h2>
            <div className="flex flex-col gap-2">
              {contest.visibility === ContestVisibility.PRIVATE && (
                <div className="flex w-fit items-center justify-start gap-1 rounded bg-primary px-2 py-1 text-xs text-white">
                  <FontAwesomeIcon icon={faLock} size="xs" />
                  {t('visibilityStatus.button')}
                </div>
              )}

              {!!contest.room && (
                <Link href={`/rooms/${contest.room.id}/view`}>
                  <div className="flex w-fit items-center justify-start gap-1 rounded bg-primary px-2 py-1 text-xs text-white hover:bg-secondary duration-300">
                    <FontAwesomeIcon icon={faComments} size="xs" />
                    {contest.room.name}
                  </div>
                </Link>
              )}
            </div>
          </div>
        </div>
        {!!contest.roomId && (
          <div className="flex h-auto w-full  flex-col bg-gray-200 px-4 py-3 text-xs text-secondary">
            <Link href={`/rooms`}>{t('visibilityStatus.rooms')}</Link>
          </div>
        )}
      </div>
    </>
  );
};

export default ContestVisibilityStatus;
