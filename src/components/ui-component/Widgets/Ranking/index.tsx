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
  const { data: ranking, isLoading: loadingranking } = api.ranking.getAllInView.useQuery();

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
      <div className="my-10">
        {content.desc === 'manual' ? (
          <div className="grid gap-x-4 sm:grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-y-5 p-1">
            {ranking?.map((user) => (
              <UserCard key={user.user.id} user={user.user} setting={settings} />
            ))}
          </div>
        ) : (
          <div className="grid gap-x-4 sm:grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-y-5 p-1">
            {user?.slice(0, 10).map((user) => (
              <UserCard key={user.id} user={user} setting={settings} />
            ))}
          </div>
        )}
      </div>
      {user?.length && user?.length > 1 && (
        <div className="flex justify-end max-sm:mx-5">
          <Button iconRight={faArrowRight as IconProp} classButton="justify-end" label={t('seeUser')} onClick={handelClick} />{' '}
        </div>
      )}
    </>
  );
};

export default RankingWidget;
