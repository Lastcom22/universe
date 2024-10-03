import { type ReactElement } from 'react';
import Image from 'next/image';

interface ArticleContentProps {
  image?: string;
  children?: ReactElement | ReactElement[];
  title: string;
  description: string;
}

export const ArticleContent = ({ image, title, description }: ArticleContentProps) => {
  return (
    <>
      <div
        className={`
        flex flex-1 flex-col`}
      >
        <div
          className={`
        my-4 flex flex-row gap-2`}
        >
          <div className=" flex-none">{image && <Image src={image} alt="Content Image" width={70} height={70} />}</div>
          <div className={`mx-5 flex flex-1 flex-col`}>
            <h3 className="pb-5">{title}</h3>
            <p>{description}</p>
          </div>
        </div>
      </div>
    </>
  );
};

export default ArticleContent;
