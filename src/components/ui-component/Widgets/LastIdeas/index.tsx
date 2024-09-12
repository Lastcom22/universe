import { useTranslations } from 'next-intl';
import IdeaComponent from '@/components/ui-component/Idea';
import { api } from '@/utils/api';
import { faArrowRight } from '@fortawesome/free-solid-svg-icons';
import { type IconProp } from '@fortawesome/fontawesome-svg-core';
import Button from '../../Button';
import { type EdgeConfig } from '@/types/edge_config';
import { env } from '@/env.mjs';
import Link from 'next/link';
import { Skeleton } from '@mui/material';

const LastIdeas = ({ settings }: { settings: EdgeConfig; widget: { type: string; content: unknown } }) => {
  const t = useTranslations('Home');

  const isHackia = env.NEXT_PUBLIC_CONFIG_CLIENT === 'universe_hackia';
  const IsBpd = env.NEXT_PUBLIC_CONFIG_CLIENT === 'universe_bpd';

  const { data, isLoading } = api.ideas.getAll.useQuery({
    take: 4,
    sort: {
      createdAt: 'desc'
    }
  });

  if (isLoading) {
    return (
      <div className="mx-auto max-w-6xl">
        <h2 className={`mb-9 mt-3 border-b pb-5 max-sm:p-3 ${IsBpd ? 'text-[#00558c]' : ''}`}>{t('last_ideas_header')}</h2>

        <div className="grid gap-x-4 gap-y-5 p-1 sm:grid-cols-1 md:grid-cols-2 lg:grid-cols-4">
          {Array.from(new Array(4)).map((_, index) => (
            <div key={index}>
              <Skeleton variant="rectangular" width="100%" height={500} />
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (!data) {
    return <></>;
  }

  return (
    <div className="mx-auto max-w-6xl">
      {isHackia ? (
        <div className="mb-9 mt-3 border-b pb-5 max-sm:p-3 ">
          <h2 className="flex content-center justify-center text-3xl text-[#ff6809]">{t('last_ideas_header')}</h2>
        </div>
      ) : (
        <h2 className={`mb-9 mt-3 border-b pb-5 max-sm:p-3 ${IsBpd ? 'text-[#00558c]' : ''}`}>{t('last_ideas_header')}</h2>
      )}
      <div className="grid w-full grid-cols-1 gap-x-4 gap-y-12 p-3 sm:grid-cols-2 sm:p-0 lg:grid-cols-4 lg:p-0">
        {data[0].map((idea) => {
          return <IdeaComponent key={`idea-${idea.id}`} idea={idea} settings={settings} />;
        })}
      </div>
      {data && (
        <div className="my-3 flex justify-end">
          <Link href="/ideas">
            <Button iconRight={faArrowRight as IconProp} classButton="justify-end" label={t('seeIdeas')} />
          </Link>
        </div>
      )}
    </div>
  );
};

export default LastIdeas;
