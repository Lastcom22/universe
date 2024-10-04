import React from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faLightbulb, faTrophy, faUsers } from '@fortawesome/free-solid-svg-icons';
import { type IconProp } from '@fortawesome/fontawesome-svg-core';
import { api } from '@/utils/api';
import { useTranslations } from 'next-intl';
import Loader from '@/components/ui-component/Loader';
import { env } from '@/env.mjs';

const isbpd = env.NEXT_PUBLIC_CONFIG_CLIENT === 'universe_bpd';

const CounterSection = () => {
  const t = useTranslations('Home.counters');

  const { data, isLoading } = api.pages.getCountersWitgets.useQuery();

  const [ideas, contest, users] = isLoading || !data ? [0, 0, 0] : data;

  if (isLoading) {
    return <Loader />;
  }

  return (
    <div className="mx-auto max-w-7xl">
      <section className={`${!isbpd ? 'bg-gray-200' : ''} mb-9 px-6 py-12 `}>
        <div className="container mx-auto">
          <div className="-mx-4 flex flex-wrap justify-center">
            <div className="mb-4 w-full px-4 lg:mb-0 lg:w-1/3">
              <div className="rounded-lg bg-white p-6 text-center shadow-lg">
                <FontAwesomeIcon icon={faLightbulb as IconProp} className="mb-2 text-4xl text-secondary" />
                <p className="text-xl font-semibold">{t('ideas')}</p>
                <p className="text-3xl font-bold">{ideas}</p>
              </div>
            </div>
            <div className="mb-4 w-full px-4 lg:mb-0 lg:w-1/3">
              <div className="rounded-lg bg-white p-6 text-center shadow-lg">
                <FontAwesomeIcon icon={faTrophy as IconProp} className="mb-2 text-4xl text-headerAnalytics" />
                <p className="text-xl font-semibold">{t('contests')}</p>
                <p className="text-3xl font-bold">{contest}</p>
              </div>
            </div>
            <div className="w-full px-4 lg:w-1/3">
              <div className="rounded-lg bg-white p-6 text-center shadow-lg">
                <FontAwesomeIcon icon={faUsers as IconProp} className="mb-2 text-4xl text-primary" />
                <p className="text-xl font-semibold">{t('innovators')}</p>
                <p className="text-3xl font-bold">{users}</p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default CounterSection;
