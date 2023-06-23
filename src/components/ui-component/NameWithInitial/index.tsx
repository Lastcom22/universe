import React from "react";

interface Props {
  name: string;
  onlyInitial?: boolean;
  className?: string;
  classNameForName?: string;
  classSize?: string;
  withInitialSize?: string
}
const NameWithInitial = ({ name, onlyInitial, className, classNameForName, classSize, withInitialSize }: Props) => {
  return (
    <>
      <div className={`${withInitialSize ?? 'w-full'} flex align-center`}>
        <div className={`align-middle text-center ${classSize ?? 'h-6 w-6'} rounded-full bg-teal-600 text-white px-1 ${className ?? ''}`}>{name?.charAt(0)}</div>
      </div>
      {!onlyInitial && <p className={`pt-2 ${classNameForName ?? 'text-xs'}`}>{name}</p>}
    </>
  );
};

export default NameWithInitial;
