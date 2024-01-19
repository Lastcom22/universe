import React from "react";
import type { User } from '@prisma/client';

interface Props {
  authors?: User[];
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
      {visibleAuthors.map((author, index) => (
        <div
          key={author.id}
          style={{
            zIndex: MAX_AUTHORS - index,
            marginLeft: index > 0 ? '-0.7rem' : 0, 
            position: 'relative'
          }}
          className="align-middle text-center h-8 w-8 rounded-full bg-teal-600 text-white px-1 text-lg"
        >
          {author?.name?.charAt(0)}
        </div>
      ))}
      {hiddenAuthors.length > 0 && (
        <div
          className="align-middle text-center h-8 w-8 rounded-full bg-gray-300 text-gray-600 px-1 text-lg" 
          style={{ marginLeft: '-0.7rem' }}
        >
          ...
        </div>
      )}
    </div>
  );
};

export default NameWithInitialAuthors;
