/* eslint-disable @typescript-eslint/no-non-null-assertion */
import Layout from '@/layout';
import { type ReactElement } from 'react';
import { type GetServerSidePropsContext } from 'next';
import { useRouter } from 'next/router';
import { getUserLocaleMessages } from '@/utils/messages';
import { api } from '@/utils/api';
import UpdateIdea from '@/components/idea/UpdateIdea';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { type IconProp } from '@fortawesome/fontawesome-svg-core';
import { faXmark } from '@fortawesome/free-solid-svg-icons';
import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { type IdeaView } from '@/components/ui-component/Idea';
import { env } from '@/env.mjs';
import { get } from '@vercel/edge-config';
import { type EdgeConfig } from '@/types/edge_config';
import NotAuthorized from '@/components/ui-component/NotAuthorized';
import Loader from '@/components/ui-component/Loader';
import { getServerAuthSession } from '@/server/auth';

const AcceptContribution = ({ setting, SessionUserId }: { setting: EdgeConfig; SessionUserId?: string }) => {
  const router = useRouter();
  const t = useTranslations('AcceptContribution');
  const [showAlert, setShowAlert] = useState(true);

  const contributionId = router.query.id as string;
  const { data: commentData, isLoading } = api.comment.get.useQuery({ id: contributionId });

  const hideAlert = () => {
    setShowAlert(false);
  };

  if (isLoading) return <Loader />;
  const accessAllowed = commentData?.idea.authors.some((aut) => aut.id === SessionUserId);

  const statusContrubitions = commentData?.idea.status.contribute;

  if (!statusContrubitions || !accessAllowed) return <NotAuthorized />;

  return (
    <>
      <div className="flex w-full flex-col">
        <div className={`${showAlert ? '' : 'hidden'} my-4 w-full rounded border-2 border-[#A9DAE4] bg-[#D0EFF5] p-8 text-sm shadow-md`}>
          <div className="mb-5 flex flex-row">
            <div className="flex-1 items-start text-cyan-700">
              <h1>{t('title_alert')}</h1>
              <br />
              <p>{t('paragraph_1_alert')}</p>
              <br />
              <p>{t('paragraph_2_alert')}</p>
            </div>
            <div>
              <FontAwesomeIcon onClick={hideAlert} icon={faXmark as IconProp} className="text-cyan-700 hover:cursor-pointer" />
            </div>
          </div>
        </div>
        {commentData?.idea && (
          <div className="flex flex-row max-sm:flex-col">
            <div className="mr-2 mt-5 w-2/5 flex-row max-sm:w-full max-sm:flex-col">
              <div className="w-full rounded border border-y-0 border-l-4 border-r-0 border-primary bg-[#e8e8e8] p-8 text-sm shadow-md">
                <h1 className="pb-2">{t('sugested_contribution')}</h1>
                <div className="mb-5 flex flex-row">
                  <div className="flex-1 items-start text-secondary">{commentData?.user.name ?? ('' as string)}</div>
                  <span className="ml-auto rounded bg-transparent p-1 text-xs text-black">
                    {commentData?.createdAt.toLocaleDateString('es-ES')}
                  </span>
                </div>
                <hr />
                <div className="mt-2 flex flex-row">
                  <p>{commentData?.body}</p>
                </div>
              </div>
            </div>
            {commentData.idea && (
              <div className="w-3/5 max-sm:w-full">
                <UpdateIdea
                  idea={commentData.idea as IdeaView}
                  setting={setting}
                  fromContribution={true}
                  idUserContribution={commentData.userId}
                />
              </div>
            )}
          </div>
        )}
      </div>
    </>
  );
};

AcceptContribution.getLayout = function getLayout(page: ReactElement) {
  return <Layout requiredUser>{page}</Layout>;
};

AcceptContribution.messages = [
  'Idea',
  'IdeaDetail',
  'IdeaInfo',
  'IdeaComments',
  'Unauthorized',
  'IdeaComment',
  'UpdateIdea',
  'AcceptContribution',
  ...Layout.messages
];

export default AcceptContribution;

export async function getServerSideProps(context: GetServerSidePropsContext) {
  const messages = await getUserLocaleMessages(context, AcceptContribution.messages);
  const setting = await get(env.NEXT_PUBLIC_CONFIG_CLIENT);
  const userSession = await getServerAuthSession(context);

  return {
    props: {
      messages,
      setting,
      SessionUserId: userSession?.user.id
    }
  };
}
