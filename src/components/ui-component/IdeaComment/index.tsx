/* eslint-disable @typescript-eslint/no-non-null-assertion */
import Button from '../Button';
import { TextareaAutosize } from '@mui/material';
import { Box, Tabs, Tab } from '@mui/material';
import { TabPanel, TabContext, TabList } from '@mui/lab';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { FormEvent, useState } from 'react';
import { useTranslations } from 'next-intl';
import type { IdeaView } from '../Idea';
import { api } from '@/utils/api';
import Loader from '@/components/ui-component/Loader';
import CommentView, { CommentIdeaView } from '../CommentView';
import ContributionView from '../ContributionView';
import { useSession } from 'next-auth/react';


const IdeaComment = ({idea}: {idea: IdeaView}) => {
    const t = useTranslations('IdeaComment');
    const [value, setValue] = useState('1');

    const { data } = useSession();
    const user = data?.user;

    const { data: ideaComments, isLoading } = api.comment.getCommentsIdea.useQuery({ ideaId: idea.id });

    const createComment = api.comment.create.useMutation()
    

    const parsedComments = ideaComments?.reduce((acc, comment) => {

        return { comments: [...acc.comments, ...(comment.isContribution ? [] : [comment])], 
                contributions: [...acc.contributions, ...(comment.isContribution ? [comment] : [])]}

    },{comments:[] as CommentIdeaView[], contributions:[] as CommentIdeaView[]})


    if (isLoading) {
        return <Loader />;
    }
    const handleChange = (event: React.SyntheticEvent, newValue: string) => {
        setValue(newValue);
    };

    const handleSubmit = (e: React.SyntheticEvent) => {
        e.preventDefault();
        const target = e.target as typeof e.target & {
          isContribution: {value: number}
          comment: { value: string }
        };
        const isContribution = !!target.isContribution.value
        const comment = target.comment.value

        createComment.mutate({body: comment, isContribution: isContribution, ideaId: idea.id, userId: user!.id })
        
      }
    return (
    <>
        {parsedComments?.contributions?.map((comment, i) => {
            return(
                <ContributionView key={i} comment={comment} />
            )
        })}
        <div className="mt-10">
            <h2 className="w-1/4 text-xl mb-5">{t("comment-title")}</h2>
            <div className="rounded border shadow-md bg-white p-5">
                <div>
                    <TabContext value={value}>
                        <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
                        <TabList onChange={handleChange} aria-label="lab API tabs example">
                            <Tab label="Comments" value="1"/>
                            {!idea.status.isInitial &&
                                <Tab label="Contributions" value="2" />
                            }
                        </TabList>
                        </Box>
                        <TabPanel value="1">
                            <form onSubmit={handleSubmit}>
                                <div className="flex flex-row">
                                    <input type="hidden" name="isContribution" value={undefined} />
                                    <TextareaAutosize name="comment" className="w-3/4 text-xs resize-none h-1 min-h-fit border-2 p-2" minRows={10} placeholder={t("comment-placeholder")} />
                                    <div className="w-1/4 bg-cyan-50 text-sky-600 px-4 py-3 ml-3" role="alert">
                                        <p className="text-xs border-b-2 border-sky-200 pb-2">{t("comment-info")}</p>
                                        <p className="text-xs pt-2">{t("comment-info-additional")}</p>
                                    </div>
                                </div>
                                <div className="w-3/4 text-right mt-2">
                                    <Button type="submit" label={t("comment-send")} />
                                </div>
                            </form>
                        </TabPanel>
                        <TabPanel value="2">
                            <form onSubmit={handleSubmit}>
                                <div className="flex flex-row">
                                    <input type="hidden" name="isContribution" value={1}/>
                                    <TextareaAutosize name="comment" className="w-3/4 text-xs resize-none h-1 min-h-fit border-2 p-2" minRows={10} placeholder={t("contribution-placeholder")} />
                                    <div className="w-1/4 bg-cyan-50 text-sky-600 px-4 py-3 ml-3" role="alert">
                                        <p className="text-xs border-b-2 border-sky-200 pb-2">{t("contribution-info")}</p>
                                        <p className="text-xs pt-2">{t("contribution-info-additional")}</p>
                                    </div>
                                </div>
                                <div className="w-3/4 text-right mt-2">
                                    <Button type="submit" label={t("contribution-send")} />
                                </div>
                            </form>
                        </TabPanel>
                    </TabContext>
                </div>
            </div>
        </div>
        <div>
            <h2 className="border-black-200 mb-5 border-b-2 pb-2 text-xl mt-7">{parsedComments?.comments.length} {t("comment-title")}</h2>
        </div>
        {parsedComments?.comments?.map((comment, i) => {
            return(
                <CommentView key={i} comment={comment} />
            )
        })}
    </>
    );
};

export default IdeaComment;
