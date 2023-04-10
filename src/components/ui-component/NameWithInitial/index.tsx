interface Props {
  name: string;
}
const NameWithInitial = ({ name }: Props) => {
  return (
    <>
      <div className="w-1/4">
        <div className="m-1 h-6 w-6 rounded-full bg-teal-600 text-white">{name?.charAt(0)}</div>
      </div>
      <p className="text-xs">{name}</p>
    </>
  );
};

export default NameWithInitial;
