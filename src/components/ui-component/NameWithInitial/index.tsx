/* eslint-disable @next/next/no-img-element */
import React from 'react';

interface Props {
  name: string;
  onlyInitial?: boolean;
  className?: string;
  classNameForName?: string;
  image?: string | null;
  classSize?: string;
  withInitialSize?: string;
}

const NameWithInitial = ({ name, onlyInitial, image, className, classNameForName, classSize, withInitialSize }: Props) => {
  return (
    <>
      <div className={`${withInitialSize ?? 'w-full'} align-center flex`}>
        {image && image !== null ? (
          <div className={`overflow-hidden rounded-full ${classSize ?? 'h-6 w-6'} ${className ?? ''}`}>
            <img src={image} alt={name} className="h-full w-full object-cover" style={{ borderRadius: '50% 50% 0 0' }} />
          </div>
        ) : (
          <div className={`rounded-full bg-primary px-1 text-center align-middle text-white ${classSize ?? 'h-6 w-6'} ${className ?? ''}`}>
            {name?.charAt(0).toUpperCase()}
          </div>
        )}
      </div>
      {!onlyInitial && <p className={`pt-2 ${classNameForName ?? 'text-xs'}`}>{name}</p>}
    </>
  );
};

export default NameWithInitial;
