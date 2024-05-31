import React from 'react';
import parse from 'html-react-parser';
import withLanguage, { type WithLanguageProps } from '@/hof/withLanguage';
import { api } from '@/utils/api';
import ViewPageCollection from './PageCollection';
import { type EdgeConfig } from '@/types/edge_config';

const ViewPageDirectory = ({ id, bucketName, settings, getLanguageId }: { id: string, bucketName: string; settings: EdgeConfig } & WithLanguageProps) => {
  const languageId = getLanguageId();

  const { data: PageData, isLoading } = api.pages.getById.useQuery({ id });

  if (isLoading) {
    return null;
  }
  const info = PageData?.pageInfo.find((x) => x.languageId === languageId) ?? PageData?.pageInfo[0];

  return (
    <div>
      <div className="bg-gray-200 p-4">
        <h2 className="mb-2 text-2xl font-bold quill-content">{parse(info?.name ?? '')}</h2>
        <div className="my-5 quill-content">{parse(info?.description ?? '')}</div>
      </div>
      <div>
        {PageData?.collectionPage
          .filter((page) => page.collectionPage.active === true)
          .map((x, index) => (
            <div className="mb-8" key={index}>
              <ViewPageCollection page={x.collectionPage} bucketName={bucketName} settings={settings} />
            </div>
          ))}
      </div>
    </div>
  );
};

export default withLanguage(ViewPageDirectory);