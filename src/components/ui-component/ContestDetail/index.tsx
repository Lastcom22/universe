import parse from 'html-react-parser';
import { type Contest } from '@prisma/client';
import Image from 'next/image';
import Advice from '@/components/ui-component/Advice';

const ContestDetail = ({ contest }: { contest: Contest }) => {
  return (
    <>
      <div className="mr-5 flex w-3/4 flex-col">
        <h2 className=" w-full pt-5 pb-8 text-xl">{contest.title}</h2>
        <div className='bg-white shadow-md'>
          {contest.image && <Image alt={contest.title} src={contest.image} width={1980} height={1980} className="rounded-t border w-full max-h-96"/>}
          <div className="rounded-b border p-10">
            <div className="mb-5">{parse(contest.description)}</div>
          </div>
        </div>
      
        <div className='my-5'>
          {!!contest.additionalInformation  && <Advice parentClassName='flex w-full flex-row justify-between rounded-md border-l-[6px] border-primary bg-neutral-200 py-4' className='flex-1' advice={contest.additionalInformation}/>}
        </div> 
      </div>
    </>
  );
};

export default ContestDetail;
