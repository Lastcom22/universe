import React from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faLightbulb, faTrophy, faUsers } from '@fortawesome/free-solid-svg-icons';
import { type IconProp } from '@fortawesome/fontawesome-svg-core';
import { api } from '@/utils/api';
import { useTranslations } from 'next-intl';
import Loader from '@/components/ui-component/Loader';

const CounterSection = () => {

    const t = useTranslations('Home.contadores');

    const { data, isLoading } = api.ideas.getAll.useQuery();

    const { data: contest, isLoading: loadingContest } = api.contest.getAll.useQuery();

    const { data: user, isLoading: loadingUsers } = api.users.getUsersWithIdeas.useQuery();

    if (isLoading || loadingContest || loadingUsers) {
        return <Loader />;
      }
console.log(data?.length)
  return (
    <section className="bg-gray-200 py-12 px-4 my-5">
    <div className="container mx-auto">
      <div className="flex flex-wrap justify-center -mx-4">
        <div className="w-full lg:w-1/3 px-4 mb-4 lg:mb-0">
          <div className="bg-white p-6 rounded-lg shadow-lg text-center">
            <FontAwesomeIcon icon={faLightbulb as IconProp} style={{ color: '#EF6C40' }} className="text-4xl mb-2" />
            <p className="text-xl font-semibold">{t('ideas')}</p>
            <p className="text-3xl font-bold">{data?.length}</p>
          </div>
        </div>
        <div className="w-full lg:w-1/3 px-4 mb-4 lg:mb-0">
          <div className="bg-white p-6 rounded-lg shadow-lg text-center">
            <FontAwesomeIcon icon={faTrophy as IconProp} style={{ color: '#252f3c' }} className="text-4xl mb-2" />
            <p className="text-xl font-semibold">{t('Concursos')}</p>
            <p className="text-3xl font-bold">{contest?.length}</p>
          </div>
        </div>
        <div className="w-full lg:w-1/3 px-4">
          <div className="bg-white p-6 rounded-lg shadow-lg text-center">
            <FontAwesomeIcon icon={faUsers as IconProp} style={{ color: '#1cafb4' }} className="text-4xl mb-2" />
            <p className="text-xl font-semibold">{t('innovadores')}</p>
            <p className="text-3xl font-bold">{user?.length}</p>
          </div>
        </div>
      </div>
    </div>
  </section>  
  );
};

export default CounterSection;