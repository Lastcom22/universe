import parse from 'html-react-parser';
import Image from 'next/image';
import Advice from '@/components/ui-component/Advice';
import { type ContestProps } from '@/components/contest/DetailContest';
import { type WithLanguageProps } from '@/hof/withLanguage';
import { useMemo, useState } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import Link from 'next/link';
import { faFile, faDownload } from '@fortawesome/free-solid-svg-icons';
import { type IconProp } from '@fortawesome/fontawesome-svg-core';

const ContestDetail = ({ contest, getLanguageId }: { contest: ContestProps } & WithLanguageProps) => {
  const [hovered, setHovered] = useState(false);

  const language = getLanguageId();

  const contestInfo = useMemo(() => {
    return contest?.contestInfo.find((x) => x.languageId === language) || contest?.contestInfo[0];
  }, [language, contest]);

  return (
    <>
      <div className="mr-5 flex w-3/4 flex-col max-sm:w-full">
        <h2 className=" w-full pb-8 pt-5 text-xl">{contestInfo?.title}</h2>
        <div className="rounded bg-white shadow-md max-sm:w-full">
          <Image
            alt={contestInfo?.title ?? ''}
            src={contest?.image || '/assets/images/contest-r1280x448.png'}
            width={1980}
            height={1980}
            className="max-h-96 w-full rounded-t border"
          />
          <div className="quill-content px-6 py-9">{parse(contestInfo?.description ?? '')}</div>
        </div>
        <div className="my-5">
          {!!contestInfo?.additionalInformation && (
            <Advice
              parentClassName="flex w-full flex-row justify-between rounded-md border-l-[6px] border-primary bg-neutral-200 p-5"
              className="flex-1"
              advice={parse(contestInfo.additionalInformation)}
            />
          )}
        </div>
        {contest.legalBases && (
          <div className="my-4 w-2/12 rounded border bg-white p-3 text-sm text-gray-500 shadow-md">
            <FontAwesomeIcon icon={hovered ? (faDownload as IconProp) : (faFile as IconProp)} className="pr-2" />
            <Link
              href={contest.legalBases}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-secondary"
              onMouseEnter={() => setHovered(true)}
              onMouseLeave={() => setHovered(false)}
            >
              Base Legal
            </Link>
          </div>
        )}
      </div>
    </>
  );
};

export default ContestDetail;
