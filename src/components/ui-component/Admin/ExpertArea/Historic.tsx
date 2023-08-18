import React from 'react';
import { type FullIdea } from './RevisionModal';
import { Chip, Avatar } from '@mui/material';
import Link from 'next/link';
import { useTranslations } from 'next-intl';

const Historic = ({ idea }: { idea: FullIdea }) => {
    const t = useTranslations('AdminExpertArea.historicTab');
  const formatDateDifference = (date: string | number | Date) => {
    const now = new Date();
    const createdAt = new Date(date);
    const timeDifference = now.getTime() - createdAt.getTime();
    const daysDifference = Math.floor(timeDifference / (1000 * 3600 * 24));

    if (daysDifference === 1) {
      return `${t("time1")}`;
    } else {
      return `${daysDifference} ${t("time2")}`;
    }
  };
  return (
    <div>
       <h2>{t("title")}</h2>
    <div className="w-1/2 rounded-md bg-blue-100 p-4 my-3">
      <h3 className="mb-3 text-xl font-semibold">{t("historicCategory")}</h3>
      <Chip label={formatDateDifference(idea.createdAt)} />
      <div className="text-gray-700">
        <p>
        {t("descripciónCategory")} <b>{idea.category.name ?? ''}</b> {t("by")} {' '}
          <Link href={`/users/${idea.createdBy.id}/view`} target='_blank'>
          <Chip color="primary" clickable  avatar={<Avatar alt="Natacha" src={idea.createdBy.image ?? ''} />} label={idea.createdBy.name}  />
          </Link>
        </p>
      </div>
    </div>
    <div className="w-1/2 rounded-md bg-blue-100 p-4">
      <h3 className="mb-3 text-xl font-semibold">{t("titleStatus")}</h3>
      <Chip label={formatDateDifference(idea.updatedAt)} />
      <div className="text-gray-700">
        <p>
        {t("descripciónStatus")} <b>{idea.status.name ?? ''}</b> {t("by")} <b>{idea.createdBy.name}</b>
        </p>
      </div>
    </div>
    </div>
  );
};

export default Historic;
