import React from 'react';
import { Avatar, List, ListItem, ListItemAvatar, ListItemText, Typography, Divider, TextareaAutosize } from '@mui/material';
import { type FullIdea } from './RevisionModal';
import Button from '@/components/ui-component/Button';
import { useTranslations } from 'next-intl';

const CommentHistoric = ({ idea }: { idea: FullIdea | null | undefined }) => {
  const t = useTranslations('AdminExpertArea');
  return (
    <>
      <div className="mb-5">
        <Typography variant="subtitle1">{t('commentHistoric.Comments')}</Typography>
        <TextareaAutosize
          placeholder={t('commentHistoric.placeholderComment')}
          className="min-h-60 min-h-[6rem] w-full border border-solid border-gray-300 p-4"
        />
        <Typography variant="caption" display="block" gutterBottom>
          {t('commentHistoric.descriptionComment')}
        </Typography>
      </div>
      <div className="mb-3 flex justify-end">
        <Button disabled={false} label={t('commentHistoric.save')} onClick={() => console.log('jjs')} />
      </div>

      <List>
        {idea?.lifeCycleHistoric && idea?.lifeCycleHistoric?.length > 0 && <Typography variant="h6">{t('commentHistoric.commentsExpert')}</Typography>}
        {idea?.lifeCycleHistoric?.map((comment, index) => {
          if(!comment.comment){
            return null
          }
          return (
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
          )
        } )}
      </List>

      <List>
        {idea?.comments && idea?.comments?.length > 0 && <Typography variant="h6">{t('commentHistoric.commentsUser')}</Typography>}
        {idea?.comments?.map((comment, index) => (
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
    </>
  );
};

export default CommentHistoric;
