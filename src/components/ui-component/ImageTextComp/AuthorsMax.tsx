/* eslint-disable @next/next/no-img-element */
import React from 'react';
import type { User, UserDetails } from '@prisma/client';
import Link from 'next/link';

interface Props {
  authors?: (User & { details?: UserDetails | null })[];
}

const NameWithInitialAuthors = ({ authors }: Props) => {
  const MAX_AUTHORS = 3;

  if (!authors || authors.length === 0) {
    return null;
  }

  const visibleAuthors = authors.slice(0, MAX_AUTHORS);
  const hiddenAuthors = authors.slice(MAX_AUTHORS);

  return (
    <div className="flex items-center">
      {visibleAuthors.map((author, index) => {
        const imageAuthor = author?.details?.image ?? author?.image ?? '';
        return (
          <div
            key={author.id}
            style={{
              zIndex: MAX_AUTHORS - index,
              marginLeft: index > 0 ? '-0.7rem' : 0,
              position: 'relative'
            }}
            className={`text-center align-middle ${
              !author.image ? 'bg-primary' : ''
            } h-8 w-8 rounded-full text-lg text-white hover:h-10  hover:w-10`}
          >
            <Link href={`/users/${author.id}/view`}>
              {imageAuthor ? (
                <img
                  src={imageAuthor}
                  alt={author.name ?? 'image autor'}
                  className="h-full w-full rounded-full object-cover"
                  style={{ borderRadius: '50%' }}
                />
              ) : (
                author.name?.charAt(0)
              )}
            </Link>
          </div>
        );
      })}
      {hiddenAuthors.length > 0 && (
        <div className="mt-3 h-8 w-8 rounded-full px-1 text-center align-middle text-lg text-gray-600" style={{ marginLeft: '-0.5rem' }}>
          ...
        </div>
      )}
    </div>
  );
};

export default NameWithInitialAuthors;
