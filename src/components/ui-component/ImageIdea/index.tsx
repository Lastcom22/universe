/* eslint-disable @next/next/no-img-element */
import Image from 'next/image';

interface ImageIdeaProps {
  url: string;
  title: string;
  width?: number;
  height?: number;
  className?: string;
}

export const ImageIdea = ({ title, url, className, height, width }: ImageIdeaProps) => {
  return (
    <>
      {url.includes('.svg') ? (
        <img
          alt={title}
          src={url}
          className={className}
        />
      ) : (
        <Image
          alt={title}
          src={url}
          className={className}
          width={width || 0}
          height={height || 0}
          sizes="150vw"
        />
      )}
    </>
  );
};
