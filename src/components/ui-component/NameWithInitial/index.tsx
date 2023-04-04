interface Props {
  name: string;
}
const NameWithInitial = ({ name }: Props) => {
  return (
    <>
      <div className="w-1/4">
        <div className="m-1 h-10 w-10 rounded-full bg-teal-600 py-2 text-center text-white">{name.charAt(0)}</div>
      </div>
      <div className="flex w-3/4 flex-col">
        <div className="flex flex-row flex-wrap place-content-stretch">
          <p className="text-s">{name}</p>
        </div>
      </div>
    </>
  );
};

export default NameWithInitial;
