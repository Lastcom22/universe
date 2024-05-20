/* eslint-disable @typescript-eslint/no-unsafe-argument */
import Link from 'next/link';
import Image from 'next/image';
import HTMLEllipsis from 'react-lines-ellipsis/lib/html';
import withLanguage, { type WithLanguageProps } from '@/hof/withLanguage';
import React from 'react';
import Button from '../Button';
import type { cardWidget, translationsCardWidget } from '@prisma/client';

const CardWidgetView = ({ card, getLanguageId }: { card: cardWidget & { translations: translationsCardWidget[] } } & WithLanguageProps) => {
  const langId = getLanguageId();

  const itemInfo = card?.translations.find((il) => il.langId === langId) ?? card?.translations[0];

  return (
    <div className="mr-4 flex sm:mx-0">
      <div className="relative m-2 h-96 flex-1 rounded bg-white shadow-lg">
        <Link href={itemInfo?.url ?? ''} target={`${card?.openNewPage ? '_blank' : '_parent'}`}>
          <div className="overflow-hidden rounded-t">
            <Image
              width={270}
              height={250}
              src={card?.image || '/assets/images/cms_page_default.png'}
              alt="Error"
              className="h-40 w-full object-cover"
            />
          </div>
        </Link>
        <div>
          <h3 className="mb-2 p-4 text-lg font-bold">{itemInfo?.title ?? ''}</h3>
          <HTMLEllipsis
            unsafeHTML={itemInfo?.body ?? ''}
            maxLine={3}
            ellipsis="..."
            basedOn="letters"
            className="overflow-hidden p-4 text-sm"
          />
        </div>
        <div className="absolute bottom-0 w-full p-4">
          <Link href={itemInfo?.url ?? ''} target={`${card?.openNewPage ? '_blank' : '_parent'}`}>
            <Button label={itemInfo?.titleUrl ?? ''} classButton="w-full" />
          </Link>
        </div>
      </div>
    </div>
  );
};

export default withLanguage(CardWidgetView);
