interface Props {
  name: string;
  onlyInitial?: boolean;
  className?: string;
  classNameForName?: string;
  classSize?: string;
}
const NameWithInitial = ({ name, onlyInitial, className, classNameForName, classSize }: Props) => {
  return (
    <>
      <div className="w-full flex align-center">
        <div className={`m-1 ${classSize ?? 'h-6 w-6'} rounded-full bg-teal-600 text-white px-1 ${className ?? ''}`}>{name?.charAt(0)}</div>
        <p className={`text-xs pt-2 ${classNameForName ?? ''}`}>{name}</p>
      </div>
      {!onlyInitial && <p className="text-xs">{name}</p>}
    </>
  );
};

export default NameWithInitial;
