import { useTranslations } from 'next-intl';
import IdeaComponent from '@/components/ui-component/Idea';
import { api } from '@/utils/api';
import { faArrowRight } from '@fortawesome/free-solid-svg-icons';
import { type IconProp } from '@fortawesome/fontawesome-svg-core';
import Button from '../../Button';
import { useRouter } from 'next/router';
import { type EdgeConfig } from '@/types/edge_config';
import { env } from '@/env.mjs';

const LastIdeas = ({ settings }: { settings: EdgeConfig; widget: { type: string; content: unknown } }) => {
  const t = useTranslations('Home');
  const router = useRouter();
  const isHackia = env.NEXT_PUBLIC_CONFIG_CLIENT === 'universe_hackia';
  const { data } = api.ideas.getAll.useQuery({
    take: 4,
    sort: {
      createdAt: 'desc'
    }
  });

  if (!data) {
    return <></>;
  }
  const handelClick = () => {
    void router.push(`/ideas/`);
  };
  return (
    <div className="max-w-6xl mx-auto">
      {isHackia ? (
        <div className="mb-9 mt-3 border-b pb-5 max-sm:p-3 ">
          <h2 style={{fontFamily: 'unset', fontStyle: 'inherit', letterSpacing: '0.01em'}} className='flex justify-center content-center text-3xl text-[#ff6809]'>{t('last_ideas_header')}</h2>
        </div>
      ) : (
        <h2 className="mb-9 mt-3 border-b pb-5 max-sm:p-3">{t('last_ideas_header')}</h2>
      )}
      <div className="grid w-full grid-cols-1 gap-x-4 gap-y-12 p-3 sm:grid-cols-2 sm:p-0 lg:grid-cols-4 lg:p-0">
        {data[0].map((idea) => {
          return <IdeaComponent key={`idea-${idea.id}`} idea={idea} settings={settings} />;
        })}
      </div>
      {data && (
        <div className="my-3 flex justify-end">
          <Button iconRight={faArrowRight as IconProp} classButton="justify-end" label={t('seeIdeas')} onClick={handelClick} />{' '}
        </div>
      )}
    </div>
  );
};

export default LastIdeas;
