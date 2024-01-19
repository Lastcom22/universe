/* eslint-disable @typescript-eslint/no-unsafe-argument */
import Link from 'next/link';
import Image from 'next/image';
import HTMLEllipsis from 'react-lines-ellipsis/lib/html';
import withLanguage, { type WithLanguageProps } from '@/hof/withLanguage';
import React from 'react';
import { api } from '@/utils/api';
import Button from '../Button';

const CardWidgetView = ({ id, getLanguageId }: { id: string } & WithLanguageProps) => {
  const langId = getLanguageId();

  const { data, isLoading } = api.cardWidget.getById.useQuery({ id: id });

  if (isLoading) <>...</>;

  const itemInfo = data?.translations.find((il) => il.langId === langId) ?? data?.translations[0];

  return (
    <div className="flex sm:mx-0 mr-4">
  <div className="relative m-2 h-96 flex-1 rounded bg-white shadow-lg">
    <Link href={itemInfo?.url ?? ''} target={`${data?.openNewPage ? '_blank' : '_parent'}`}>
      <div className="overflow-hidden rounded-t">
        <Image
          width={270}
          height={250}
          src={data?.image || '/assets/images/cms_page_default.png'}
          alt="Error"
          className="object-cover w-full h-40"
        />
      </div>
    </Link>
      <div>
        <h3 className="text-lg font-bold mb-2 p-4">{itemInfo?.title ?? ''}</h3>
        <HTMLEllipsis
          unsafeHTML={itemInfo?.body ?? ''}
          maxLine={3}
          ellipsis="..."
          basedOn="letters"
          className="text-sm overflow-hidden p-4"
        />
      </div>
      <div className='absolute bottom-0 p-4 w-full'>
        <Link href={itemInfo?.url ?? ''} target={`${data?.openNewPage ? '_blank' : '_parent'}`}>
          <Button label={itemInfo?.titleUrl ?? ''} classButton="w-full" />
        </Link>
      </div>
  </div>
</div>

  );
};

export default withLanguage(CardWidgetView);
