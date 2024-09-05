/* eslint-disable @typescript-eslint/no-non-null-assertion */
import type { Prisma, User, Idea, UserDetails } from '@prisma/client';
import { useTranslations } from 'next-intl';
import { Divider } from '@mui/material';
import useUserLanguage from '@/hooks/useUserLanguage';
import { type EdgeConfig } from '@/types/edge_config';
import { env } from '@/env.mjs';
import CardManual from './manual';
import CardForPoints from './points';

export interface UserCardProps {
  user: User & {
    ideas: Idea[];
    details: UserDetails | null;
  };
}

const RankingWidget = ({ widget, settings }: { widget: { type: string; content: Prisma.JsonValue }; settings: EdgeConfig }) => {
  const locale = env.NEXT_PUBLIC_CONFIG_DEFAULT_INTERFACE_LANGUAGE;
  const IsBpd = env.NEXT_PUBLIC_CONFIG_CLIENT === 'universe_bpd';
  
  const langUser = useUserLanguage();
  const widgetContent = widget.content as { [key: string]: { title: string; desc: string } };
  const content = widgetContent.hasOwnProperty(langUser[1] ?? locale) ? widgetContent[langUser[1] ?? locale]! : { title: '', desc: '' };

  const t = useTranslations('Home.ranking');

  return (
    <div className='max-w-6xl mx-auto'>
      <h3 className={`mt-6 max-sm:mx-5 ${IsBpd ? 'text-[#00558c]' : ''}`}>{t('SeccionRanking')}</h3>
      <Divider />
      <div className="my-10">{content.desc === 'manual' ? <CardManual settings={settings} /> : <CardForPoints settings={settings} />}</div>
    </div>
  );
};

export default RankingWidget;
