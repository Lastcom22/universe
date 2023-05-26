/* eslint-disable @typescript-eslint/no-explicit-any */
import React from 'react'
import type { LifeCycle } from '@prisma/client';
import NameWithInitial from '../NameWithInitial';
import { useTranslations } from 'next-intl';

const CardCountIdeaStatus  = ({ lifecycle, numIdeas }: { lifecycle: LifeCycle, numIdeas: number }) => {
  const t = useTranslations('ExpertArea');
  
  return (
    <div key={`lf-${lifecycle.id}`} className="m-1 flex w-1/4 flex-row rounded border bg-white py-3 shadow-md">
      <div className="m-2">
        <NameWithInitial name={lifecycle.name.toUpperCase() || ''} onlyInitial={true} />
      </div>
      <div className="m-2">
        <p>
          <b>{numIdeas}</b> {t('ideas-in-status')} <span className="text-primary">{lifecycle.name}</span>
        </p>
      </div>
    </div>
  );
};

CardCountIdeaStatus.displayName = "CardCountIdeaStatus"

export default CardCountIdeaStatus;
