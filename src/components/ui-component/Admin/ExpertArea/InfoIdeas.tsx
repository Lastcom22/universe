import React, { useState } from 'react';
import { Typography, Button } from '@mui/material';
import { type FullIdea } from './RevisionModal';
import { useTranslations } from 'next-intl';
import parse from 'html-react-parser';
import Link from 'next/link';
import Image from 'next/image';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { type IconProp } from '@fortawesome/fontawesome-svg-core';
import { faDownload, faFile } from '@fortawesome/free-solid-svg-icons';
import { type EdgeConfig } from '@/types/edge_config';
import NameUser from '@/utils/formatUserName/nameFormat';

const InfoIdea = ({ idea, settings }: { idea: FullIdea; settings: EdgeConfig }) => {
  const t = useTranslations('AdminExpertArea');
  const [hovered, setHovered] = useState<number | null>(null);
  return (
    <div>
      <div className="mb-5 flex rounded bg-gray-50 p-4 shadow-md">
        {idea.image && (
          <div className="mr-4 w-1/2">
            <Image src={idea.image ?? ''} width={500} height={700} alt="error" />
          </div>
        )}

        <div>
          <Typography className="p-2 text-sm" variant="subtitle1">
            <b>{t('user')}: </b>
            {NameUser(idea.createdBy ?? '', settings)}
          </Typography>
          <Typography className="p-2 text-sm" variant="subtitle1">
            <b>{t('Votes')}: </b>
            {idea.totalVotes ?? ''}
          </Typography>
          <Typography className="p-2 text-sm" variant="subtitle1">
            <b>{t('Comments')}: </b>
            {idea.totalComments ?? ''}{' '}
          </Typography>
          <Typography className="p-2 text-sm" variant="subtitle1">
            <b>{t('State')}: </b>
            {idea.status.name ?? ''}{' '}
          </Typography>
          <Typography className="p-2 text-sm" variant="subtitle1">
            <b>{t('Authors')}: </b>
            {idea?.authors?.map((author, index) => (
              <span key={index}>
                {NameUser(author, settings)}
                {index < idea.authors.length - 1 && ' - '}
              </span>
            ))}
          </Typography>
        </div>
      </div>

      <div className="mb-5 rounded p-4 shadow-md">
        <Typography className="text-sm" variant="subtitle1">
          <b>{t('Content')}: </b>
        </Typography>
        <div className="line-clamp-3 max-h-20 overflow-hidden">
          <Typography variant="subtitle1" className='quill-content'>
            {parse(idea?.description ?? '')}
          </Typography>
        </div>
      </div>
      {idea.attachments?.length !== 0 && (
        <div className="mt-20">
          <div className="flex gap-3 max-sm:flex-col">
            {idea.attachments.map((attachment, index: number) => {
              return (
                <div key={index} className="mb-4 rounded border bg-white p-3 text-sm text-gray-500 shadow-md">
                  <FontAwesomeIcon icon={hovered === index ? (faDownload as IconProp) : (faFile as IconProp)} className="pr-2" />
                  <Link
                    href={attachment.path}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-secondary"
                    onMouseEnter={() => setHovered(index)}
                    onMouseLeave={() => setHovered(-1)}
                  >
                    {attachment.name}
                  </Link>
                </div>
              );
            })}
          </div>
        </div>
      )}
      <div className="mb-3 flex justify-end">
        <Link href={`/ideas/${idea.id}/view`} target="_blank">
          <Button className="text-sm capitalize" variant="outlined">
            {t('viewIdea')}
          </Button>
        </Link>
      </div>
    </div>
  );
};

export default InfoIdea;
