/* eslint-disable @typescript-eslint/no-non-null-assertion */
import { useLocale } from 'next-intl';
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

export interface UserCardProps {
  user: User & {
    ideas: Idea[];
    details: UserDetails | null;
  };
}

const RankingWidget = ({ widget }: { widget: { type: string; content: Prisma.JsonValue } }) => {
  const locale = useLocale().toUpperCase();
  const widgetContent = widget.content as { [key: string]: { title: string; desc: string } };
  const content = widgetContent.hasOwnProperty(locale) ? widgetContent[locale]! : { title: '', desc: '' };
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
      <div className="my-10 flex flex-wrap max-sm:flex-col pr-3">
        {content.desc === 'manual'
          ? ranking?.map((users) => (
              <div key={users.id} className="mx-2 sm:w-1/4 w-full ">
                <UserCard key={`user-${users.id}`} user={users.user} />
              </div>
            ))
          : user?.slice(0, 10).map((users) => (
              <div key={users.id} className="mx-2 sm:w-1/4 w-full">
                <UserCard key={`user-${users.id}`} user={users} />
              </div>
            ))}
      </div>
      {user?.length && user?.length > 1 && <div className='flex justify-end max-sm:mx-5'><Button iconRight={faArrowRight as IconProp} classButton='justify-end' label={t('seeUser')} onClick={handelClick} /> </div> }
    </>
  );
};

export default RankingWidget;