import BreadcrumbsIdea from '@/components/ui-component/Breadcrumbs';
import useLocalizeOrDefault from '@/hooks/useLocalizeOrDefault';
import React from 'react';
import Link from 'next/link';
import parse from 'html-react-parser';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { type IconProp } from '@fortawesome/fontawesome-svg-core';
import PopoverSocialMediaRepository from '@/components/ui-component/PopoverSocialMedia/shareInRepository';
import { faLink } from '@fortawesome/free-solid-svg-icons';
import type { PageItemToTranslation, Language } from '@prisma/client';
import type { FullRepositoryItem } from '.';
import { useTranslations } from 'next-intl';

const ViewLinkItem = ({ repositoryItem }: { repositoryItem: FullRepositoryItem }) => {
  const t = useTranslations('Cms');
  const localize = useLocalizeOrDefault();
  const localized = localize<PageItemToTranslation & { lang: Language }>(repositoryItem);
  const formatter = new Intl.DateTimeFormat('es-ES', { dateStyle: 'long', timeStyle: 'medium' });

  return (
    <>
      <div className="flex w-full">
        <BreadcrumbsIdea id={repositoryItem.id} name={localized.title} />
      </div>
      <div className="w-full bg-white p-10 shadow-md">
        <div className="flex w-full justify-between">
          <div className="flex gap-3">
            <FontAwesomeIcon icon={faLink as IconProp} size="lg" className="m-auto" />
            <h1>{localized.title}</h1>
          </div>
          <div>
            <div className="flex gap-7">
              <PopoverSocialMediaRepository item={repositoryItem} />
              <Link href={localized.url ?? '#'} target={'_blank'}>
                <div className="inline-block rounded bg-primary p-2 text-xs text-white hover:bg-primaryDark active:bg-primaryDarker">
                  {t('open_link')}
                </div>
              </Link>
            </div>
          </div>
        </div>

        <hr className="ml-10 mt-10 " />
        <div className="px-10 py-10">
          <div>{parse(localized.body)}</div>
          <div className="mt-5 text-xs">
            {t('published_at')}: {formatter.format(new Date(repositoryItem.createdAt))}
          </div>
        </div>
      </div>
    </>
  );
};

export default ViewLinkItem;
