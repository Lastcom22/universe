/* eslint-disable @typescript-eslint/no-non-null-assertion */
import Layout from '@/layout';
import { type ReactElement } from 'react';
import { type GetServerSidePropsContext } from 'next';
import { useRouter } from 'next/router';
import { getUserLocaleMessages } from '@/utils/messages';
import { useSession } from 'next-auth/react';
import { api } from '@/utils/api';
import UpdateIdea from '@/pages/ideas/update';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faXmark } from '@fortawesome/free-solid-svg-icons';
import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { type IdeaView } from '@/components/ui-component/Idea';

const AcceptContribution = ({}) => {
  const router = useRouter();
  const { data } = useSession();
  const user = data?.user;
  const t = useTranslations("AcceptContribution");

  const [showAlert, setShowAlert] = useState(true);

  const contributionId = router.query.id as string;
  const { data: commentData, isLoading: isLoadingComment } = api.comment.get.useQuery({ id: contributionId });

  const { data: ideaData, isLoading: isLoadingIdea } = api.ideas.get.useQuery({ id: commentData?.idea.id ?? '' });



  const hideAlert = () => {
    setShowAlert(false)
  }

  return (
    <>
      <div className="flex w-full flex-col">
        <div className={`${showAlert ? '' : "hidden"} w-full rounded border-[#A9DAE4] border-2 bg-[#D0EFF5] p-8 text-sm shadow-md`}>
          <div className="mb-5 flex flex-row">
            <div className="flex-1 items-start text-cyan-700">
              <h1>{t("title_alert")}</h1>
              <br/>
              <p>{t("paragraph_1_alert")}</p>
              <br/>
              <p>{t("paragraoh_2_alert")}</p>
            </div>
            <div>
              <FontAwesomeIcon onClick={hideAlert} icon={faXmark} className='text-cyan-700 hover:cursor-pointer' />
            </div>
          </div>
        </div>
        {commentData?.idea && (
          <div className="row flex">
            <div className="w-2/5 mr-2 mt-5">
              <div className="flex flex-row">
                <div className="w-full rounded border border-l-4 border-y-0 border-r-0 border-primary bg-[#e8e8e8] p-8 text-sm shadow-md">
                  <h1 className='pb-2'>{t("sugested_contribution")}</h1>
                  <div className="mb-5 flex flex-row">
                    <div className="flex-1 items-start text-secondary">{commentData?.user.name}</div>
                    <div>
                      <span className="ml-auto rounded bg-gray-100 p-1 text-xs text-black">
                        {commentData?.createdAt.toLocaleDateString('es-ES')}
                      </span>
                    </div>
                  </div>
                  <hr />
                  <div className="mt-2 flex flex-row">
                    <p>{commentData?.body}</p>
                  </div>
                </div>
              </div>
            </div>
            {
              ideaData &&
              <div className='w-3/5'>
                <UpdateIdea idea={ideaData as IdeaView ?? undefined} />
              </div>
            }
          </div>
        )}
      </div>
    </>
  );
};

AcceptContribution.getLayout = function getLayout(page: ReactElement) {
  return <Layout>{page}</Layout>;
};

AcceptContribution.messages = ['Idea', 'IdeaDetail', 'IdeaComments', 'IdeaComment', 'UpdateIdea', 'AcceptContribution', ...Layout.messages];

export default AcceptContribution;

export async function getServerSideProps(context: GetServerSidePropsContext) {
  const messages = await getUserLocaleMessages(context, AcceptContribution.messages);

  return {
    props: {
      messages
    }
  };
}
