/* eslint-disable @typescript-eslint/no-non-null-assertion */
import type { Prisma, User, Idea, UserDetails } from '@prisma/client';
import { api } from '@/utils/api';
import { useTranslations } from 'next-intl';
import Loader from '@/components/ui-component/Loader';
import UserCard from '../../UserCard';
import { faArrowRight } from '@fortawesome/free-solid-svg-icons';
import { type IconProp } from '@fortawesome/fontawesome-svg-core';
import { Divider } from '@mui/material';
import { useRouter } from 'next/router';
import Button from '../../Button';
import useUserLanguage from '@/hooks/useUserLanguage';
import { type EdgeConfig } from '@/types/edge_config';
import { env } from '@/env.mjs';

export interface UserCardProps {
  user: User & {
    ideas: Idea[];
    details: UserDetails | null;
  };
}

const RankingWidget = ({ widget, settings }: { widget: { type: string; content: Prisma.JsonValue }; settings: EdgeConfig }) => {
  const locale = env.NEXT_PUBLIC_CONFIG_DEFAULT_INTERFACE_LANGUAGE;
  const langUser = useUserLanguage();
  const widgetContent = widget.content as { [key: string]: { title: string; desc: string } };
  const content = widgetContent.hasOwnProperty(langUser[1] ?? locale) ? widgetContent[langUser[1] ?? locale]! : { title: '', desc: '' };
  const router = useRouter();

  const t = useTranslations('Home.ranking');

  const { data: user, isLoading: loadingUsers } = api.users.getUsersWithIdeas.useQuery();
  const { data: ranking, isLoading: loadingranking } = api.ranking.getAll.useQuery();

  if (loadingUsers || loadingranking) {
    return <Loader />;
  }

  const handelClick = () => {
    void router.push(`/users/`);
  };

  return (
    <>
      <h3 className="mt-6 max-sm:mx-5">{t('SeccionRanking')}</h3>
      <Divider />
      <div className="my-10 flex flex-wrap max-sm:flex-col pr-3 mx-2">
        {content.desc === 'manual'
          ? ranking?.map((users) => (
              <div key={users.user.id} className="my-2 sm:w-1/4 w-full">
                <div className='sm:w-11/12 w-full'>
                <UserCard key={`user-${users.id}`} user={users.user} setting={settings} />
                </div>
              </div>
            ))
          : user?.slice(0, 10).map((users) => (
              <div key={users.id} className="my-2 sm:w-1/4 w-full">
                <div className='sm:w-11/12 w-full'>
                <UserCard key={`user-${users.id}`} user={users} setting={settings}/>
                </div>
              </div>
            ))}
      </div>
      {user?.length && user?.length > 1 && <div className='flex justify-end max-sm:mx-5'><Button iconRight={faArrowRight as IconProp} classButton='justify-end' label={t('seeUser')} onClick={handelClick} /> </div> }
    </>
  );
};

export default RankingWidget;