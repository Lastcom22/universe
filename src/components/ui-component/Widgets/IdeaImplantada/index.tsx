/* eslint-disable @typescript-eslint/no-non-null-assertion */
import type { User, Idea, UserDetails } from '@prisma/client';
import { api } from '@/utils/api';
import { useTranslations } from 'next-intl';
import Loader from '@/components/ui-component/Loader';
import { faArrowRight } from '@fortawesome/free-solid-svg-icons';
import { type IconProp } from '@fortawesome/fontawesome-svg-core';
import Button from '../../Button';
import IdeaComponent from '../../Idea';
import { type EdgeConfig } from '@/types/edge_config';
import Link from 'next/link';
import { env } from '@/env.mjs';

export interface UserCardProps {
  user: User & {
    ideas: Idea[];
    details: UserDetails | null;
  };
}

const IdeaImplantadaWidget = ({ settings }: { settings: EdgeConfig }) => {
  const t = useTranslations('Home');
  const { data: ideas, isLoading } = api.ideas.getIdeasImplanted.useQuery();

  if (isLoading) {
    return <Loader />;
  }

  const IsBpd = env.NEXT_PUBLIC_CONFIG_CLIENT === 'universe_bpd';

  return (
    <div className="mb-6 max-w-6xl mx-auto">
      <h2 className={`mb-9 mt-3 border-b pb-5 max-sm:p-3 ${IsBpd ? 'text-[#00558c]' : ''}`}>{t('IdeaImplantada')}</h2>
      <div className="grid w-full grid-cols-1 gap-y-12 p-3 sm:grid-cols-2 sm:p-0 lg:grid-cols-4 lg:p-0">
        {ideas?.map((idea) => (
          <div key={idea.id} className="m-3">
            <IdeaComponent idea={idea} settings={settings} />
          </div>
        ))}
      </div>
      {ideas && ideas.length > 4 && (
        <div className="my-3 flex justify-end">
          <Link href={`/ideas?statusid=${ideas[0]?.statusId ?? ''}`}>
          <Button iconRight={faArrowRight as IconProp} classButton="justify-end" label={t('seeIdeas')} />
          </Link>
          
        </div>
      )}
    </div>
  );
};

export default IdeaImplantadaWidget;
