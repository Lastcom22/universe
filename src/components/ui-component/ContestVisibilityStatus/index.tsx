import Button from '../Button';
import { useTranslations } from 'next-intl';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faLock, faComment } from '@fortawesome/free-solid-svg-icons';
import { type Contest, type Idea, ContestVisibility } from '@prisma/client';
import { IdeaView } from '../Idea';

export type ContestProps = {
  ideas: IdeaView[];
} & Contest;

export const ContestVisibilityStatus = ({ contest }: { contest: ContestProps }) => {
  const t = useTranslations('Contest');
  return (
    <>
      <div className="flex w-full flex-col gap-3 rounded bg-white py-4 shadow-md">
        <div className="mx-3">
          <h2 className="pb-2">{t('visibilityStatus.title')}</h2>
          <div className='flex flex-col gap-2'>
            {contest.visibility === ContestVisibility.PRIVATE && (
              <div className="flex w-fit items-center justify-start gap-1 rounded bg-primary px-2 py-1 text-xs text-white">
                <FontAwesomeIcon icon={faLock} size="xs" />
                {t('visibilityStatus.button')}
              </div>
            )}

            {!!contest.roomId && (
              <div className="flex w-fit items-center justify-start gap-1 rounded bg-primary px-2 py-1 text-xs text-white">
                <FontAwesomeIcon icon={faComment} size="xs" />
                {contest.roomId}
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
};

export default ContestVisibilityStatus;
