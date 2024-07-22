import Image from 'next/image';

interface Props {
  url: string;
}

const ImgSlideVideo = ({ url }: Props) => {
  return (
    <div className="absolute left-0 top-0 z-[-1] h-[40rem] w-full overflow-hidden bg-white opacity-40 sm:h-[28rem]">
      <Image 
        src={url} 
        alt="error" 
        layout="fill" 
        objectFit="cover" 
        quality={100}
      />
    </div>
  );
};

export default ImgSlideVideo;
