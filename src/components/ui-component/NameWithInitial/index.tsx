interface Props {
  name: string;
  onlyInitial?: boolean;
}
const NameWithInitial = ({ name, onlyInitial }: Props) => {
  return (
    <>
      <div className="w-full flex align-center">
        <div className="m-1 h-6 w-6 rounded-full bg-teal-600 text-white px-1">{name?.charAt(0)}</div>
        <p className="text-xs pt-2">{name}</p>
      </div>
      {!onlyInitial && <p className="text-xs">{name}</p>}
    </>
  );
};

export default NameWithInitial;
