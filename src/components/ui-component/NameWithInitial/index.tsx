interface Props {
  name: string;
  onlyInitial?: boolean;
  className?: string;
  classNameForName?: string;
  classSize?: string;
  withNameSize?: string;
}
const NameWithInitial = ({ name, onlyInitial, className, classNameForName, classSize, withNameSize }: Props) => {
  return (
    <>
      <div className={`flex align-center ${withNameSize ?? 'w-full'}`}>
        <div className={`m-1 ${classSize ?? 'h-6 w-6'} rounded-full bg-teal-600 text-white px-1 ${className ?? ''}`}>{name?.charAt(0)}</div>
      </div>
      {!onlyInitial && <p className={`pt-2 ${classNameForName ?? 'text-xs'}`}>{name}</p>}
    </>
  );
};

export default NameWithInitial;
