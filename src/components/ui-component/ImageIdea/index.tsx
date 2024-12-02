/* eslint-disable @next/next/no-img-element */
import Image from 'next/image';

interface IImageIdeaProps {
  url: string;
  title: string;
  isCard: boolean;
}

export const ImageIdea = ({ title, url, isCard }: IImageIdeaProps) => {
  const commonClass = isCard ? 'h-52 w-full object-cover' : 'align-center m-auto h-auto max-h-96 w-auto border bg-transparent text-center';

  return (
    <div>
      {url.includes('.svg') ? (
        <img
          alt={title}
          src={url}
          className={commonClass}
        />
      ) : (
        <Image
          alt={title}
          src={url}
          className={commonClass}
          width={isCard ? 350 : 0}
          height={isCard ? 300 : 0}
          sizes="150vw"
        />
      )}
    </div>
  );
};
