import BreadcrumbsIdea from '@/components/ui-component/Breadcrumbs';
//import useLocalizeOrDefault from '@/hooks/useLocalizeOrDefault';
import React from 'react';
import Link from 'next/link';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { type IconProp } from '@fortawesome/fontawesome-svg-core';
import { faLink } from '@fortawesome/free-solid-svg-icons';
//import type { PageItemToTranslation, Language } from '@prisma/client';
import type { FullRepositoryItem } from '.';

const ViewLinkItem = ({ repositoryItem }: { repositoryItem: FullRepositoryItem }) => {
    //const formatter = new Intl.DateTimeFormat('es-ES', { dateStyle: 'long', timeStyle: 'medium' });
  
    return (
      <>
        <div className="flex w-full">
          <BreadcrumbsIdea />
        </div>
  
        <div className="w-full bg-white p-10 shadow-md">
          <div className="flex w-full justify-end">
            <Link href='#' target={'_blank'}>
              <div className="inline-block rounded bg-primary p-2 text-xs text-white hover:bg-primaryDark active:bg-primaryDarker">
                Abrir Link
              </div>
            </Link>
          </div>
          <div className="flex w-36 justify-start">
            <FontAwesomeIcon icon={faLink as IconProp} size="lg" className="m-auto" />
            <h1>Falta...</h1>
          </div>
          <hr className="ml-10 mt-10 " />
          <div className="px-10 py-10">
            <div>Falta...</div>
            <div className="mt-5 text-xs">
           { repositoryItem?.id ?? ''}
            </div>
          </div>
        </div>
      </>
    );
};

export default ViewLinkItem;
