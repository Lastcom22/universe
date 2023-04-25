/* eslint-disable @typescript-eslint/no-non-null-assertion */
import Layout from '@/layout';
import { type ReactElement } from 'react';
import { type GetServerSidePropsContext } from 'next';
import { api } from '@/utils/api';
import BreadcrumbsIdea from '@/components/ui-component/Breadcrumbs';
import { useRouter } from 'next/router';
import { getUserLocaleMessages } from '@/utils/messages';
import Loader from '@/components/ui-component/Loader';
import { useSession } from 'next-auth/react';
import SidebarContestDetail, { ContestProps } from '@/components/ui-component/SideBarContestDetail';
import ContestDetail from '@/components/ui-component/ContestDetail';
import type { Contest, Idea } from '@prisma/client';
import ContestLastestIdeas from '@/components/ui-component/ContestsLastestIdeas';


const ContestView = ({}) => {

  const router = useRouter();
  const { data } = useSession();
  const user = data?.user;

  const idContest = router.query.id as string;

  const { data: contestData, isLoading } = api.contest.get.useQuery({ id: idContest });
  const { data: lifeCycleGroupData, isLoading: lifeCycleGroupIsLoading} = api.lifeCycleGroup.getAll.useQuery();

  console.log({contestData})

  if (isLoading) {
    return <Loader />;
  }
  if (!contestData) {
    return null
  }

  return (
    <>
      <div className="flex w-full max-w-6xl flex-col">
        <BreadcrumbsIdea />
        <div className='flex flex-row mb-5'>
          <ContestDetail contest={contestData} />
          <SidebarContestDetail contest={contestData} /> 
        </div>
        <ContestLastestIdeas contest={contestData} lifeCycleGroupData={lifeCycleGroupData}/>
      </div>
    </>
  );
};

ContestView.getLayout = function getLayout(page: ReactElement) {
  return <Layout>{page}</Layout>;
};

ContestView.messages = ['Contest', ...Layout.messages];

export default ContestView;

export async function getServerSideProps(context: GetServerSidePropsContext) {
  const messages = await getUserLocaleMessages(context, ContestView.messages);

  return {
    props: {
      messages
    }
  };
}
