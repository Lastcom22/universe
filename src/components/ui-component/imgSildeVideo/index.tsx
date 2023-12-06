/* eslint-disable @next/next/no-img-element */
interface Props {
  url: string;
}

const ImgSildeVideo = ({ url }: Props) => {
  return (
    <div className="absolute left-0 top-0 z-[-1] h-[40rem] w-full overflow-hidden bg-white opacity-40 sm:h-[33rem]">
      <img src={url} alt="error" className="h-full w-full" />
    </div>
  );
};

export default ImgSildeVideo;
