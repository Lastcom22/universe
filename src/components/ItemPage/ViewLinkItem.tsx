import BreadcrumbsIdea from '@/components/ui-component/Breadcrumbs';
import React from 'react';
import Link from 'next/link';
import parse from 'html-react-parser';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { type IconProp } from '@fortawesome/fontawesome-svg-core';
import PopoverSocialMediaRepository from '@/components/ui-component/PopoverSocialMedia/shareInRepository';
import { faLink } from '@fortawesome/free-solid-svg-icons';
import withLanguage, { type WithLanguageProps } from '@/hof/withLanguage';
import { env } from '@/env.mjs';
import { pickColorBasedOnBackground } from '@/utils/color';
import useUserLanguage from '@/hooks/useUserLanguage';
import DateTimeFormat from '@/utils/dates/DateTimeFormat';
import { type FullRepositoryItem } from '@/pages/[slug]/[item]';

const ViewLinkItem = ({ repositoryItem, getLanguageId }: { repositoryItem: FullRepositoryItem } & WithLanguageProps) => {
  const languageId = getLanguageId();
  const langUser = useUserLanguage();
  const colorText = pickColorBasedOnBackground(env.NEXT_PUBLIC_PRIMARY_DARK, '#000', '#fff');

  const info = repositoryItem?.translations?.find((x) => x.langId === languageId) ?? repositoryItem?.translations[0];

  return (
    <>
      <div className="flex w-full">
        <BreadcrumbsIdea id={repositoryItem?.id} name={info?.title ?? ''} />
      </div>
      <div className="w-full bg-white p-10 shadow-md">
        <div className="flex w-full justify-between">
          <div className="flex gap-3">
            <FontAwesomeIcon icon={faLink as IconProp} size="lg" className="m-auto" />
            <h1>{info?.title ?? ''}</h1>
          </div>
          <div>
            <div className="flex gap-7">
              <PopoverSocialMediaRepository item={repositoryItem} />
              <Link href={info?.url ?? '#'} target={'_blank'}>
                <div className="inline-block rounded bg-primary p-2 text-xs hover:bg-primaryDark" style={{ color: colorText }}>
                  Open Link
                </div>
              </Link>
            </div>
          </div>
        </div>

        <hr className="ml-10 mt-10 " />
        <div className="px-10 py-10">
          <div className="quill-content">{parse(info?.body ?? '')}</div>
          <div className="mt-5 text-xs">
            Published at:{' '}
            {repositoryItem?.createdAt ? DateTimeFormat(new Date(repositoryItem.createdAt), langUser[1]) : 'Fecha no disponible'}
          </div>
        </div>
      </div>
    </>
  );
};

export default withLanguage(ViewLinkItem);
