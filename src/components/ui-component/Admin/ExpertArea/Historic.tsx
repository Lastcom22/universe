import React from 'react';
import { type FullIdea } from './RevisionModal';
import { Chip, Avatar } from '@mui/material';
import Link from 'next/link';
import { useTranslations } from 'next-intl';
import { formatRelativeDate } from '@/utils/dates/newDateFormat';

const Historic = ({ idea }: { idea: FullIdea }) => {
  const t = useTranslations('AdminExpertArea.historicTab');

  return (
    <div>
      <h2>{t('title')}</h2>
      <div className="my-3 w-1/2 rounded-md bg-blue-100 p-4">
        <h3 className="mb-3 text-xl font-semibold">{t('historicCategory')}</h3>
        <Chip label={formatRelativeDate(idea.createdAt as unknown as string)} />
        <div className="text-gray-700">
          <p>
            {t('descripciónCategory')} <b>{idea.category.name ?? ''}</b> {t('by')}
            <Link href={`/users/${idea.createdBy.id}/view`} target="_blank">
              <Chip
                color="primary"
                clickable
                avatar={<Avatar alt="Natacha" src={idea.createdBy.image ?? ''} />}
                label={idea.createdBy.name}
              />
            </Link>
          </p>
        </div>
      </div>
      <div className="w-1/2 rounded-md bg-blue-100 p-4">
        <h3 className="mb-3 text-xl font-semibold">{t('titleStatus')}</h3>

        {idea.lifeCycleHistoric.map((history, index) => (
          <div key={history.id} className='my-4'>
            <Chip label={formatRelativeDate(history.createdAt as unknown as string)} />
            <div className="text-gray-700">
              <p>
                {index === idea.lifeCycleHistoric.length - 1 ? t('descripCreate') : t('descripciónStatus')}{' '}
                <b>{history.status.name ?? ''}</b> {t('by')} <b>{history.user.name}</b>
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Historic;
