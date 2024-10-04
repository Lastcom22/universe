import { useTranslations } from 'next-intl';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faComment } from '@fortawesome/free-solid-svg-icons';
import { type IconProp } from '@fortawesome/fontawesome-svg-core';
import Image from 'next/image';
import Link from 'next/link';
import Button from '../Button';
import { useRouter } from 'next/router';
import { type WithLanguageProps } from '@/hof/withLanguage';
import { useMemo } from 'react';
import { type ContestToLanguage } from '@prisma/client';

export type contestCardChoose = {
  id: string;
  image?: string | null;
  contestInfo: ContestToLanguage[];
};

const ContestCardChoose = ({
  contest,
  getLanguageId,
  cardChoose
}: { cardChoose: boolean; contest: contestCardChoose } & WithLanguageProps) => {
  const router = useRouter();
  const t = useTranslations('ChooseActivity');

  const goToCreateIdea = (id: string) => {
    router.push(`/ideas/create?contestId=${id}`).catch((err) => console.log(err));
  };

  const language = getLanguageId();
  const contestInfo = useMemo(
    () => contest?.contestInfo.find((x) => x.languageId === language) || contest?.contestInfo[0],
    [language, contest]
  );

  return (
    <div className="relative rounded border bg-white shadow-md">
      <div className={cardChoose ? 'h-38 relative overflow-hidden bg-cover bg-center' : 'relative h-48 overflow-hidden bg-cover bg-center'}>
        <Link href={`/contests/${contest.id ?? ''}/view`}>
          <Image
            alt={contestInfo?.title ?? ''}
            src={contest.image || '/assets/images/contest.png'}
            width={600}
            height={0}
            className="w-full"
          />
          <div className="absolute top-2 rounded">
            <FontAwesomeIcon icon={faComment as IconProp} size="lg" className="ml-4 bg-gray-700 p-2 text-white" />
          </div>
        </Link>
      </div>
      <div className={cardChoose ? 'pl-3 pt-8' : 'mb-14 py-8 pl-3'}>
        <h3 className={`${cardChoose ? 'mb-0' : 'mb-5'} text-sm text-gray-700`}>{contestInfo?.title}</h3>
      </div>
      <div className="absolute bottom-0 grid w-full items-center border-t-slate-400 bg-slate-100 px-4 py-4 text-sm">
        <div className="flex justify-center">
          <Button classButton="text-white w-60" onClick={() => goToCreateIdea(contest.id)} label={t('CardChoose.CreateIdea')} />
        </div>
      </div>
    </div>
  );
};

export default ContestCardChoose;
