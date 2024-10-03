import React from 'react';
import { type FullIdea } from './RevisionModal';
import { Chip, Avatar } from '@mui/material';
import Link from 'next/link';
import { useTranslations } from 'next-intl';
import { FormatRelativeDate } from '@/utils/dates/newDateFormat';
import useUserLanguage from '@/hooks/useUserLanguage';

const Historic = ({ idea }: { idea: FullIdea }) => {
  const t = useTranslations('AdminExpertArea.historicTab');
  const langUser = useUserLanguage();

  return (
    <div>
      <h2>{t('title')}</h2>
      <div className="my-3 w-full rounded-md bg-blue-100 p-4 sm:w-1/2">
        <h3 className="mb-3 text-xl font-semibold">{t('historicCategory')}</h3>
        {idea.CategoryHistoric.map((catH, index) => (
          <div className="my-3" key={index}>
            <Chip label={FormatRelativeDate(catH.createdAt as unknown as string, langUser[1] === 'EN')} />
            <div className="text-gray-700">
              <p>
                {index === idea.CategoryHistoric.length - 1 ? t('descripciónCategory') : t('historicategoryChange')}{' '}
                <b>{catH.category.name ?? ''}</b> {t('by')}
                <Link href={`/users/${catH.user.id ?? ''}/view`} target="_blank">
                  <Chip
                    color="primary"
                    clickable
                    avatar={<Avatar alt="Natacha" src={idea.createdBy.image ?? ''} />}
                    label={catH.user.name}
                  />
                </Link>
              </p>
            </div>
          </div>
        ))}
      </div>
      <div className="w-full rounded-md bg-blue-100 p-4 sm:w-1/2">
        <h3 className="mb-3 text-xl font-semibold">{t('titleStatus')}</h3>

        {idea.lifeCycleHistoric.map((history, index) => (
          <div key={history.id} className="my-4">
            <Chip label={FormatRelativeDate(history.createdAt as unknown as string, langUser[1] === 'EN')} />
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
