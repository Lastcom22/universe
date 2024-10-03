/* eslint-disable @typescript-eslint/no-floating-promises */
import React, { useState } from 'react';
import {
  Avatar,
  List,
  ListItem,
  ListItemAvatar,
  CircularProgress,
  ListItemText,
  Typography,
  Divider,
  TextareaAutosize
} from '@mui/material';
import { type FullIdea } from './RevisionModal';
import { useSession } from 'next-auth/react';
import Button from '@/components/ui-component/Button';
import { useTranslations } from 'next-intl';
import { api } from '@/utils/api';
import { type EdgeConfig } from '@/types/edge_config';

const CommentHistoric = ({
  idea,
  setting,
  refetchIdea
}: {
  idea: FullIdea | null | undefined;
  setting: EdgeConfig;
  refetchIdea: () => Promise<void>;
}) => {
  const t = useTranslations('AdminExpertArea');
  const { data: session } = useSession();

  //configs
  const commentsInBackOffice = setting.backoffice.comments_in_backoffice === 'true';

  const [comment, setComment] = useState('');
  const [loading, setLoading] = useState(false);
  const commentCreate = api.comment.create.useMutation();

  const newComment = () => {
    setLoading(true);
    commentCreate
      .mutateAsync({
        body: comment,
        ideaId: idea?.id ?? '',
        isContribution: false,
        type: 'IDEA',
        userId: session?.user.id ?? ''
      })
      .then(() => {
        refetchIdea();
        setComment('');
        setLoading(false);
      })
      .catch((err) => console.log(err));
  };

  return (
    <>
      {commentsInBackOffice && (
        <>
          <div className="mb-5">
            <Typography variant="subtitle1">{t('commentHistoric.Comments')}</Typography>
            <TextareaAutosize
              placeholder={t('commentHistoric.placeholderComment')}
              className="min-h-60 min-h-[6rem] w-full border border-solid border-gray-300 p-4"
              value={comment}
              onChange={(e) => setComment(e.target.value)}
            />
            <Typography variant="caption" display="block" gutterBottom>
              {t('commentHistoric.descriptionComment')}
            </Typography>
          </div>
          <div className="mb-3 flex justify-end">
            <Button disabled={false} label={t('commentHistoric.save')} onClick={newComment} />
          </div>
        </>
      )}
      <List>
        {idea?.lifeCycleHistoric?.map((comment, index) => {
          if (!comment.comment) {
            return null;
          }
          return (
            <>
              <Typography variant="h6">{t('commentHistoric.commentsExpert')}</Typography>

              <ListItem key={index}>
                <ListItemAvatar>
                  <Avatar alt={comment.user.name ?? ''} src={comment.user.image ?? ''} />
                </ListItemAvatar>
                <ListItemText
                  primary={comment.user.name ?? ''}
                  secondary={
                    <span className="my-2">
                      <React.Fragment>
                        <Typography variant="body2" color="text.secondary">
                          {new Date(comment.createdAt ?? '').toLocaleString()}
                        </Typography>
                        {comment.comment ?? ''}
                      </React.Fragment>
                      <Divider className="mt-4" />
                    </span>
                  }
                />
              </ListItem>
            </>
          );
        })}
      </List>

      <List>
        {idea?.comments && idea?.comments?.length > 0 && <Typography variant="h6">{t('commentHistoric.commentsUser')}</Typography>}
        {idea?.comments
          ?.filter((re) => re.type === 'IDEA')
          .map((comment, index) => (
            <ListItem key={index}>
              <ListItemAvatar>
                <Avatar alt={comment.user.name ?? ''} src={comment.user.image ?? ''} />
              </ListItemAvatar>
              <ListItemText
                primary={comment.user.name ?? ''}
                secondary={
                  <span className="my-2">
                    <React.Fragment>
                      <Typography variant="body2" color="text.secondary">
                        {new Date(comment.createdAt ?? '').toLocaleString()}
                      </Typography>
                      {comment.body ?? ''}
                    </React.Fragment>
                    <Divider className="mt-4" />
                  </span>
                }
              />
            </ListItem>
          ))}
      </List>
      <List>
        {idea?.comments && idea?.comments?.length > 0 && <Typography variant="h6">{t('commentHistoric.commentsEvaluation')}</Typography>}
        {idea?.comments
          ?.filter((re) => re.type === 'REVISION' && re.body)
          .map((comment, index) => (
            <ListItem key={index}>
              <ListItemAvatar>
                <Avatar alt={comment.user.name ?? ''} src={comment.user.image ?? ''} />
              </ListItemAvatar>
              <ListItemText
                primary={comment.user.name ?? ''}
                secondary={
                  <span className="my-2">
                    <React.Fragment>
                      <Typography variant="body2" color="text.secondary">
                        {new Date(comment.createdAt ?? '').toLocaleString()}
                      </Typography>
                      {comment.body ?? ''}
                    </React.Fragment>
                    <Divider className="mt-4" />
                  </span>
                }
              />
            </ListItem>
          ))}
      </List>
      {loading && (
        <div className="fixed left-0 top-0 z-50 flex h-full w-full items-center justify-center bg-black bg-opacity-25">
          <CircularProgress className="text-secondary" />
        </div>
      )}
    </>
  );
};

export default CommentHistoric;
