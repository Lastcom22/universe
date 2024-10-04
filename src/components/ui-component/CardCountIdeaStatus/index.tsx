import React from 'react';
import type { LifeCycle } from '@prisma/client';
import { useTranslations } from 'next-intl';
import Image from 'next/image';

const CardCountIdeaStatus = ({ lifecycle, numIdeas }: { lifecycle: LifeCycle; numIdeas: number }) => {
  const t = useTranslations('ExpertArea');

  const image = lifecycle.image;

  return (
    <div key={`lf-${lifecycle.id}`} className="m-1 flex w-full flex-row rounded border bg-white py-3 shadow-md">
      <div className="m-2">
        <div className={`w-2/4' 'mr-3`}>
          <div className={`h-8 w-8 py-2`}>
            <Image src={image || '/assets/images/StatusDefault.png'} width={500} height={500} alt="error" />
          </div>
        </div>
      </div>
      <div className="m-2">
        <p>
          <b>{numIdeas}</b> {t('ideas-in-status')} <span className="text-primary">{lifecycle.name}</span>
        </p>
      </div>
    </div>
  );
};

CardCountIdeaStatus.displayName = 'CardCountIdeaStatus';

export default CardCountIdeaStatus;
