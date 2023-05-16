import parse from 'html-react-parser';
import { type Contest } from '@prisma/client';
import AdviceTag from '@/components/ui-component/AdviceTag';
import Image from 'next/image';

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
          {!!contest.additionalInformation  && <AdviceTag error_msg={contest.additionalInformation}/>}
        </div>
      </div>
    </>
  );
};

export default ContestDetail;
