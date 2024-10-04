/* eslint-disable @typescript-eslint/no-floating-promises */
/* eslint-disable @typescript-eslint/no-non-null-assertion */
import { Box, Tab } from '@mui/material';
import { TabPanel, TabContext, TabList } from '@mui/lab';
import { useState, useRef, useEffect } from 'react';
import { useTranslations } from 'next-intl';
import type { IdeaView } from '@/components/ui-component/Idea';
import { api } from '@/utils/api';
import CommentView, { type CommentIdeaView } from '@/components/ui-component/CommentView';
import { useSession } from 'next-auth/react';
import { useInView } from 'react-intersection-observer';
import CircularProgress from '@mui/material/CircularProgress';
import * as React from 'react';
import FormCommentContribution from '@/components/ui-component/IdeaComment/formCommentContribution';
import withNotification, { type WithNotificationProps } from '@/hof/withNotification';
import ViewCommentExpert from '../CommentView/commentExpert';
import { useRouter } from 'next/router';
import { type EdgeConfig } from '@/types/edge_config';
import NameUser from '@/utils/formatUserName/nameFormat';
import ContributionView from '@/components/ui-component/ContributionView';

const TAKE = 3;

const IdeaComment = ({ idea, settings, sendNotifications }: { idea: IdeaView; settings: EdgeConfig } & WithNotificationProps) => {
  const t = useTranslations('IdeaComment');
  const [value, setValue] = useState('1');
  const router = useRouter();
  const [isPosting, setIsPosting] = useState(false);
  const [offset, setOffset] = useState(0);
  const [loadingMore, setLoadingMore] = useState(false);
  const [hasMoreComments, setHasMoreComments] = useState(true);

  //setting
  const contributionsActive = settings.abstract.allow_construct_on_ideas === 'true';

  const [parsedComments, setParsedComments] = useState<{ comments: CommentIdeaView[] }>({
    comments: []
  });
  const [count, setCount] = useState(0);
  const { ref, inView } = useInView({
    threshold: 0.7
  });
  const { data } = useSession();
  const user = data?.user;
  const contributionFormRef = useRef<HTMLFormElement>(null);
  const commentFormRef = useRef<HTMLFormElement>(null);

  const { data: commentsData, isLoading } = api.comment.getCommentsIdea.useQuery({ ideaId: idea.id, offset, take: TAKE });
  const { data: contributions, isLoading: isLoadingContribitions } = api.comment.getContributions.useQuery({ ideaId: idea.id });

  const createComment = api.comment.create.useMutation();

  useEffect(() => {
    if (!commentsData || !commentsData[0]) {
      return;
    }
    const [comments, count] = commentsData;
    setCount(count);

    const newParsed = comments.reduce(
      (acc, comment: CommentIdeaView) => {
        return {
          comments: [...acc.comments, ...(comment.isContribution ? [] : [comment])]
        };
      },
      { comments: [] as CommentIdeaView[] }
    );
    setParsedComments((oldParsed) => ({
      comments: [...oldParsed.comments, ...newParsed.comments]
    }));
  }, [commentsData]);

  useEffect(() => {
    if (!isLoading && inView && hasMoreComments) {
      setLoadingMore(true);
      setOffset((oft) => oft + TAKE);
    }
  }, [inView, isLoading, hasMoreComments]);

  useEffect(() => {
    if (!isLoading && loadingMore) {
      setLoadingMore(false);

      if (commentsData && commentsData[0].length < TAKE) {
        setHasMoreComments(false);
      }
    }
  }, [isLoading, loadingMore, commentsData]);

  const handleChange = (event: React.SyntheticEvent, newValue: string) => {
    setValue(newValue);
  };

  const postComment = async ({ comment, isContribution }: { comment: string; isContribution: boolean }) => {
    await createComment
      .mutateAsync({ body: comment, isContribution: isContribution, ideaId: idea.id, userId: user!.id, type: 'IDEA' })
      .then((val) => {
        sendNotifications();
        router.reload();
        return val;
      })
      .catch((err) => console.log(err));
  };

  const handleSubmit = (e: React.SyntheticEvent) => {
    e.preventDefault();
    const target = e.target as typeof e.target & {
      isContribution: { value: number };
      comment: { value: string };
    };
    const isContribution = !!target.isContribution.value;
    const comment = target.comment.value;
    if (comment) {
      setIsPosting(true);
      postComment({ comment, isContribution })
        .catch(() => console.error('refetch error'))
        .finally(() => {
          setIsPosting(false);
          contributionFormRef.current?.reset();
          commentFormRef.current?.reset();
        });
    }
  };

  const countComments = idea.lifeCycleHistoric!.filter((item) => item.comment).length;

  return (
    <>
      {contributions
        ?.filter((c) => c.accepted)
        .map((contribution) => {
          return <ContributionView settings={settings} key={`contribution-${contribution.id}`} comment={contribution} userId={user?.id} />;
        })}
      {isLoadingContribitions && <CircularProgress size={20} />}
      <div className="mt-10">
        <h2 className="mb-5 w-1/4 text-xl">{t('comment-title')}</h2>
        <div className="rounded border bg-white p-5 shadow-md">
          <div>
            <TabContext value={value}>
              <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
                <TabList onChange={handleChange} aria-label="lab API tabs example">
                  <Tab label={t('comment')} value="1" />
                  {idea.status?.contribute && contributionsActive && <Tab label={t('contribution')} value="2" />}
                </TabList>
              </Box>
              <TabPanel value="1">
                <FormCommentContribution
                  commentposibility={idea.status?.comment && !idea.bag?.blockComments}
                  TooltipErrorComment={idea.bag?.blockComments ? t('ErrorCommentBag') : t('ErrorCommentState')}
                  ref={commentFormRef}
                  isContribution={false}
                  isPosting={isPosting}
                  handleSubmit={handleSubmit}
                  textPlaceholder={t('comment-placeholder')}
                  textInfo={t('comment-info')}
                  textInfoAdditional={t('comment-info-additional')}
                  textSend={t('comment-send')}
                />
              </TabPanel>
              <TabPanel value="2">
                <FormCommentContribution
                  ref={contributionFormRef}
                  isContribution={true}
                  isPosting={isPosting}
                  handleSubmit={handleSubmit}
                  textPlaceholder={t('contribution-placeholder')}
                  textInfo={t('contribution-info')}
                  textInfoAdditional={t('contribution-info-additional')}
                  textSend={t('contribution-send')}
                />
              </TabPanel>
            </TabContext>
          </div>
        </div>
      </div>
      {idea.lifeCycleHistoric!.length > 0 && (
        <>
          {countComments > 0 && (
            <div>
              <h2 className="border-black-200 mb-5 mt-7 border-b-2 pb-2 text-xl">
                {countComments} {t('comment-Expert')}
              </h2>
            </div>
          )}
          {idea.lifeCycleHistoric!.map((comment) => {
            const imageUser = comment.user.details?.image ?? comment.user.image;
            if (comment.comment) {
              return (
                <ViewCommentExpert
                  key={`comment-${comment.id}`}
                  image={imageUser}
                  body={comment.comment ?? ''}
                  userName={NameUser(comment.user, settings)}
                  idUser={comment.user.id ?? ''}
                />
              );
            }
          })}
        </>
      )}
      <div>
        <h2 className="border-black-200 mb-5 mt-7 border-b-2 pb-2 text-xl">
          {count} {t('comment-title')}
        </h2>
      </div>
      <div>
        {contributions
          ?.filter((c) => !c.accepted)
          .map((contribution) => {
            return (
              <ContributionView settings={settings} key={`contribution-${contribution.id}`} comment={contribution} userId={user?.id} />
            );
          })}
        {parsedComments?.comments
          ?.filter((idea) => idea.type === 'IDEA')
          .map((comment) => {
            return <CommentView key={`comment-${comment.id}`} comment={comment} settings={settings} />;
          })}
        <div className="mb-7 mt-7 flex justify-center">{isLoading && <CircularProgress size={20} />}</div>
        <div ref={ref} />
      </div>
    </>
  );
};

export default withNotification(IdeaComment);
