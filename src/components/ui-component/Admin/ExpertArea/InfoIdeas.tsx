import React from 'react';
import { Typography, List, ListItem, ListItemText, Button } from '@mui/material';
import { type FullIdea } from './RevisionModal';
import { useTranslations } from 'next-intl';
import Link from 'next/link';

const InfoIdea = ({ idea }: { idea: FullIdea }) => {
    const t = useTranslations("AdminExpertArea");
  return (
    <div>
      <div className="mb-5 max-w-md rounded-lg bg-gray-50 p-4 shadow-md">
        <Typography variant="subtitle1">
          <b>{t("user")}: </b>
          {idea.createdBy.name ?? ''}
        </Typography>
        <Typography variant="subtitle1">
          <b>{t("Votes")}: </b>
          {idea.totalVotes ?? ''}
        </Typography>
        <Typography variant="subtitle1">
          <b>{t("Comments")}: </b>
          {idea.totalComments ?? ''}{' '}
        </Typography>
        <Typography variant="subtitle1">
          <b>{t("State")}: </b>
          {idea.status.name ?? ''}{' '}
        </Typography>
        <Typography variant="subtitle1">
          <b>{t("Authors")}:</b>
        </Typography>
        <List dense>
          {idea?.authors?.map((author, index) => (
            <ListItem key={index}>
              <ListItemText primary={author.name} />
            </ListItem>
          ))}
        </List>
      </div>
      <div className="mb-3 rounded-lg bg-gray-50 p-4 shadow-md">
        <Typography variant="subtitle1">
          <b>{t("Content")}: </b>
        </Typography>
        <Typography variant="subtitle1">{idea?.ideaInfo?.map((idea) => idea.description)}</Typography>
      </div>
      <div className="mb-3 flex justify-end">
        <Link href={`/ideas/${idea.id}/view`} target='_blank'>
          <Button variant="outlined">{t("viewIdea")}</Button>
        </Link>
      </div>
    </div>
  );
};

export default InfoIdea;
