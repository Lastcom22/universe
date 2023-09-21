import parse from 'html-react-parser';
import Image from 'next/image';
import Advice from '@/components/ui-component/Advice';
import { type ContestProps } from '@/components/contest/DetailContest';
import { type WithLanguageProps } from '@/hof/withLanguage';
import { useMemo } from 'react';

const ContestDetail = ({ contest, getLanguageId }: { contest: ContestProps } & WithLanguageProps) => {

  const language = getLanguageId();

  const contestInfo = useMemo(() => {
    return contest?.contestInfo.find((x) => x.languageId === language) || contest?.contestInfo[0];
  }, [language, contest]);

  return (
    <>
      <div className="mr-5 flex w-3/4 flex-col max-sm:w-full">
        <h2 className=" w-full pt-5 pb-8 text-xl">{contestInfo?.title}</h2>
        <div className='bg-white shadow-md'>
          {contest.image && <Image alt={contestInfo?.title ?? ''} src={contest.image} width={1980} height={1980} className="rounded-t border w-full max-h-96" />}
          <div className="rounded bg-white shadow-md max-sm:w-full">
            <Image alt={contestInfo?.title ?? ''} src={contest?.image || '/assets/images/contest-r1280x448.png'} width={1980} height={1980} className="max-h-96 w-full rounded-t border" />
            <div className="py-9 px-6">{parse(contestInfo?.description ?? '')}</div>
          </div>
        </div>

        <div className='my-5'>
          {!!contestInfo?.additionalInformation && <Advice parentClassName='flex w-full flex-row justify-between rounded-md border-l-[6px] border-primary bg-neutral-200 p-5' className='flex-1' advice={parse(contestInfo.additionalInformation)} />}
        </div>
      </div>
    </>
  );
};

export default ContestDetail;
