import React from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faLightbulb, faTrophy, faUsers } from '@fortawesome/free-solid-svg-icons';
import { type IconProp } from '@fortawesome/fontawesome-svg-core';
import { api } from '@/utils/api';
import { useTranslations } from 'next-intl';
import Loader from '@/components/ui-component/Loader';
import { env } from '@/env.mjs';

const isbpd = env.NEXT_PUBLIC_CONFIG_CLIENT === 'universe_bpd'

const CounterSection = () => {

    const t = useTranslations('Home.counters');

    const { data, isLoading } = api.pages.getCountersWitgets.useQuery();

   
const [ideas, contest, users] = isLoading || !data ? [0, 0, 0] : data;

    if (isLoading) {
        return <Loader />;
      }

  return (
    <section className={`${!isbpd ? 'bg-gray-200' : ''} py-12 px-4 mb-9 `}>
    <div className="container mx-auto">
      <div className="flex flex-wrap justify-center -mx-4">
        <div className="w-full lg:w-1/3 px-4 mb-4 lg:mb-0">
          <div className="bg-white p-6 rounded-lg shadow-lg text-center">
            <FontAwesomeIcon icon={faLightbulb as IconProp} className="text-4xl mb-2 text-secondary" />
            <p className="text-xl font-semibold">{t('ideas')}</p>
            <p className="text-3xl font-bold">{ideas}</p>
          </div>
        </div>
        <div className="w-full lg:w-1/3 px-4 mb-4 lg:mb-0">
          <div className="bg-white p-6 rounded-lg shadow-lg text-center">
            <FontAwesomeIcon icon={faTrophy as IconProp} className="text-4xl mb-2 text-headerAnalytics" />
            <p className="text-xl font-semibold">{t('contests')}</p>
            <p className="text-3xl font-bold">{contest}</p>
          </div>
        </div>
        <div className="w-full lg:w-1/3 px-4">
          <div className="bg-white p-6 rounded-lg shadow-lg text-center">
            <FontAwesomeIcon icon={faUsers as IconProp} className="text-4xl mb-2 text-primary" />
            <p className="text-xl font-semibold">{t('innovators')}</p>
            <p className="text-3xl font-bold">{users}</p>
          </div>
        </div>
      </div>
    </div>
  </section>  
  );
};

export default CounterSection;