import React from 'react';
import { Typography, Button } from '@mui/material';
import { type FullIdea } from './RevisionModal';
import { useTranslations } from 'next-intl';
import parse from 'html-react-parser';
import Link from 'next/link';

const InfoIdea = ({ idea, lang }: { idea: FullIdea, lang: string }) => {
  const t = useTranslations("AdminExpertArea");
  return (
    <div>
      <div className="mb-5 max-w-md rounded bg-gray-50 p-4 shadow-md">
        <Typography className="text-sm" variant="subtitle1">
          <b>{t("user")}: </b>
          {idea.createdBy.name ?? ''}
        </Typography>
        <Typography className="text-sm" variant="subtitle1">
          <b>{t("Votes")}: </b>
          {idea.totalVotes ?? ''}
        </Typography>
        <Typography className="text-sm" variant="subtitle1">
          <b>{t("Comments")}: </b>
          {idea.totalComments ?? ''}{' '}
        </Typography>
        <Typography className="text-sm" variant="subtitle1">
          <b>{t("State")}: </b>
          {idea.status.name ?? ''}{' '}
        </Typography>
        <Typography className="text-sm" variant="subtitle1">
          <b>{t("Authors")}: </b>
          {idea?.authors?.map((author, index) => (
            <span key={index}>{author.name}</span>
          ))}
        </Typography>
      </div>
      <div className="mb-5 rounded p-4 shadow-md">
        <Typography className="text-sm" variant="subtitle1">
          <b>{t("Content")}: </b>
        </Typography>
        <div className="max-h-20 overflow-hidden line-clamp-3">
          <Typography variant="subtitle1">{parse(idea?.ideaInfo?.find((idea) => idea.languageId === lang)?.description ?? '')}</Typography>
        </div>
      </div>
      <div className="mb-3 flex justify-end">
        <Link href={`/ideas/${idea.id}/view`} target='_blank'>
          <Button className="text-sm capitalize" variant="outlined">{t("viewIdea")}</Button>
        </Link>
      </div>
    </div>
  );
};

export default InfoIdea;
