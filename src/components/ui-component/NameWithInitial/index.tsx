/* eslint-disable @next/next/no-img-element */
import Image from "next/image";
import React from "react";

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
      <div className={`${withInitialSize ?? 'w-full'} flex align-center`}>
      {image && image !== null ? (
          <div className={`rounded-full overflow-hidden ${classSize ?? 'h-6 w-6'} ${className ?? ''}`}>
            <Image
              src={image}
              width={50}
              height={50}
              alt={name}
              className="h-full w-full object-cover"
              style={{ borderRadius: '50% 50% 0 0' }}
            />
          </div>
        ) : (
          <div className={`align-middle text-center rounded-full bg-primary text-white px-1 ${classSize ?? 'h-6 w-6'} ${className ?? ''}`}>{name?.charAt(0)}</div>
        )}
      </div>
      {!onlyInitial && <p className={`pt-2 ${classNameForName ?? 'text-xs'}`}>{name}</p>}
    </>
  );
};

export default NameWithInitial;

