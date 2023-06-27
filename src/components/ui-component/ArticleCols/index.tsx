import Image from 'next/image';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faLink } from '@fortawesome/free-solid-svg-icons';
import { type IconProp } from '@fortawesome/fontawesome-svg-core';

interface ArticleColsProps {
  image?: string;
  title: string;
  description: string;
  link?: string
}

export const ArticleCols = ({ image, title, description, link }: ArticleColsProps) => {
  return (
    <>
      <div className={`mx-2 flex w-full flex-col rounded-t-md  shadow shadow-slate-300 hover:shadow-slate-500 `}>
        <a href={link}>
          <div className="z-2 absolute m-3  justify-self-start flex h-[2.5rem] w-[2.5rem] items-center rounded-full bg-white">
            <FontAwesomeIcon icon={faLink as IconProp} size="xs" className='m-auto' />
          </div>
          <div>{image && <Image src={image} alt="Content Image" width={260.5} height={0} className="w-full rounded-t-md pb-3" />}</div>
          <div className="flex h-40 w-full flex-col items-start px-3">
            <h3 className="pb-5 font-bold">{title}</h3>
            <p>{description}</p>
          </div>
        </a></div>
    </>
  );
};

export default ArticleCols;
